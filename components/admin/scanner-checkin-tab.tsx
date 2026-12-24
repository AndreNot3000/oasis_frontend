'use client';

import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Users,
  ShieldCheck,
  Calendar,
  Mail,
  Phone,
  Gamepad2,
  Camera,
  CameraOff,
  Minus,
  Plus,
  RotateCcw,
  Loader2,
  MapPin,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import { getStatusBadgeClass } from './admin-shared';

const GATE_PRESETS = [
  'Main Turnstile Gate A',
  'Arcade Floor Entrance',
  'VR & Simulators Zone',
  'Party & Event Hall',
];

export function ScannerCheckInTab() {
  const [qrInput, setQrInput] = useState('');
  const [validatedTicket, setValidatedTicket] = useState<any | null>(null);
  const [quantitiesByTicket, setQuantitiesByTicket] = useState<Record<string, number>>({});
  const [locationNote, setLocationNote] = useState<string>('Main Turnstile Gate A');
  const [checkInReceipt, setCheckInReceipt] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [admittingTicketId, setAdmittingTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const validatePayload = async (rawPayload: string) => {
    const trimmed = rawPayload.trim();
    if (!trimmed) return;
    setError(null);
    setCheckInReceipt(null);
    try {
      setLoading(true);
      const res = await apiClient<any>('/tickets/validate', {
        method: 'POST',
        body: JSON.stringify({ qrPayload: trimmed }),
      });
      setValidatedTicket(res);
      const initialQty: Record<string, number> = {};
      (res.allTickets || []).forEach((t: any) => {
        initialQty[t.ticketId] = 1;
      });
      if (res.ticketId && !initialQty[res.ticketId]) {
        initialQty[res.ticketId] = 1;
      }
      setQuantitiesByTicket(initialQty);
    } catch (err: any) {
      setValidatedTicket(null);
      setError(err.message || 'Invalid or unrecognised QR token / ticket code');
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    if (!cameraOpen) return;
    let active = true;
    let frameId = 0;

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError('Camera access requires HTTPS or localhost.');
          setCameraOpen(false);
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const scanLoop = () => {
          if (!active) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
                inversionAttempts: 'dontInvert',
              });
              if (decoded?.data) {
                setQrInput(decoded.data);
                stopCamera();
                void validatePayload(decoded.data);
                return;
              }
            }
          }
          frameId = requestAnimationFrame(scanLoop);
        };
        frameId = requestAnimationFrame(scanLoop);
      } catch (err: any) {
        setError(
          err?.message || 'Unable to access camera. Check browser camera permissions.',
        );
        stopCamera();
      }
    }

    void startCamera();

    return () => {
      active = false;
      cancelAnimationFrame(frameId);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [cameraOpen]);

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    await validatePayload(qrInput);
  };

  const handleExecuteCheckIn = async (targetTicketId: string, overrideQty?: number) => {
    if (!validatedTicket) return;
    const qty = Number(overrideQty ?? quantitiesByTicket[targetTicketId] ?? 1);
    setError(null);
    try {
      setAdmittingTicketId(targetTicketId);
      const res = await apiClient<any>('/check-ins', {
        method: 'POST',
        body: JSON.stringify({
          ticketId: targetTicketId,
          quantityIn: qty,
          locationNote: locationNote.trim() || 'Main Turnstile Gate A',
        }),
      });
      setCheckInReceipt(res);
      setQuantitiesByTicket((prev) => ({
        ...prev,
        [targetTicketId]: Math.max(1, Math.min(prev[targetTicketId] || 1, res.remainingQuantity || 1)),
      }));
      setValidatedTicket((prev: any) => {
        if (!prev) return null;
        const updatedTickets = (prev.allTickets || []).map((t: any) =>
          t.ticketId === targetTicketId
            ? {
                ...t,
                admittedCount: res.totalAdmittedSoFar,
                remainingAdmissions: res.remainingQuantity,
                status: res.ticketStatus,
              }
            : t,
        );
        return {
          ...prev,
          allTickets: updatedTickets,
          admittedCount:
            prev.ticketId === targetTicketId
              ? res.totalAdmittedSoFar
              : prev.admittedCount,
          remainingAdmissions:
            prev.ticketId === targetTicketId
              ? res.remainingQuantity
              : prev.remainingAdmissions,
          status:
            prev.ticketId === targetTicketId ? res.ticketStatus : prev.status,
        };
      });
    } catch (err: any) {
      setError(err.message || 'Check-in failed');
    } finally {
      setAdmittingTicketId(null);
    }
  };

  const handleReset = () => {
    setQrInput('');
    setValidatedTicket(null);
    setCheckInReceipt(null);
    setError(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Validation Input + Camera Card */}
      <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-oasis-cyan">
              Turnstile &amp; Attraction Gate Validation
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white mt-0.5 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-oasis-yellow flex-shrink-0" />
              QR Ticket Scanner &amp; Group Check-In
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Scan a guest&apos;s Master QR pass or paste a Booking Ref (<code className="text-oasis-yellow">OAS-2026-...</code>) / Ticket Code (<code className="text-oasis-cyan">TKT-2026-...</code>).
            </p>
          </div>

          {(validatedTicket || qrInput) && (
            <button
              type="button"
              onClick={handleReset}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 border border-white/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear / Next Guest
            </button>
          )}
        </div>

        <form onSubmit={handleValidate} className="flex flex-col md:flex-row gap-2.5">
          <input
            type="text"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Scan QR or type OAS-2026-... / TKT-2026-..."
            className="flex-1 min-w-0 h-11 px-4 rounded-xl bg-[#070b18] border border-white/10 text-xs sm:text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-oasis-cyan/70"
          />
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => (cameraOpen ? stopCamera() : setCameraOpen(true))}
              className={`h-11 px-3.5 sm:px-4 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap border transition-colors ${
                cameraOpen
                  ? 'bg-rose-500/20 text-rose-200 border-rose-500/40'
                  : 'bg-[#070b18] text-oasis-cyan border-oasis-cyan/40 hover:bg-oasis-cyan/10'
              }`}
            >
              {cameraOpen ? (
                <>
                  <CameraOff className="w-4 h-4" /> Close Camera
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" /> Camera Scan
                </>
              )}
            </button>
            <button
              type="submit"
              disabled={loading || !qrInput.trim()}
              className="flex-1 md:flex-initial h-11 px-5 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-oasis-purple to-oasis-cyan text-white whitespace-nowrap inline-flex items-center justify-center gap-1.5 hover:brightness-110 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Checking...
                </>
              ) : (
                'Validate Pass'
              )}
            </button>
          </div>
        </form>

        {cameraOpen && (
          <div className="relative rounded-2xl overflow-hidden bg-black border border-oasis-cyan/45 w-full max-w-sm mx-auto aspect-square sm:aspect-[4/3]">
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 rounded-2xl border-2 border-oasis-cyan shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />
            </div>
            <div className="absolute bottom-3 inset-x-3 text-center text-[11px] font-bold text-oasis-cyan bg-black/60 backdrop-blur px-2 py-1 rounded-lg">
              Align visitor&apos;s QR code inside the frame
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Verified Pass Card */}
      {validatedTicket && (
        <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/95 border border-oasis-cyan/40 shadow-[0_16px_50px_rgba(0,240,255,0.08)] space-y-5">
          {/* Header: Guest, Reference & Amount */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-white/10">
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                Cryptographic Master QR Pass Verified
              </div>
              <h3 className="text-xl font-black text-white truncate">
                {validatedTicket.visitorName || 'Guest'}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                <span>
                  Ref:{' '}
                  <strong className="font-mono text-oasis-yellow">
                    {validatedTicket.bookingReference}
                  </strong>
                </span>
                {validatedTicket.visitDate && (
                  <span className="inline-flex items-center gap-1 text-oasis-cyan">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(validatedTicket.visitDate).toLocaleDateString('en-NG', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                )}
                {validatedTicket.customer?.email && (
                  <span className="inline-flex items-center gap-1 text-slate-400 break-all">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0" /> {validatedTicket.customer.email}
                  </span>
                )}
                {validatedTicket.customer?.phoneNumber && (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Phone className="w-3.5 h-3.5 flex-shrink-0" /> {validatedTicket.customer.phoneNumber}
                  </span>
                )}
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 flex-shrink-0">
              {validatedTicket.totalAmountMinor !== undefined && (
                <div className="text-lg font-black text-oasis-yellow tabular-nums">
                  {formatCurrency(
                    validatedTicket.totalAmountMinor,
                    validatedTicket.currency || 'NGN',
                  )}
                </div>
              )}
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${getStatusBadgeClass(
                  validatedTicket.bookingStatus || validatedTicket.status,
                )}`}
              >
                {validatedTicket.bookingStatus || validatedTicket.status}
              </span>
            </div>
          </div>

          {/* Gate Station Selector with 1-Tap Presets */}
          <div className="p-3.5 rounded-xl bg-[#070b18] border border-white/10 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label
                htmlFor="gate-station-input"
                className="text-xs font-bold text-slate-300 inline-flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-oasis-cyan" />
                Active Check-In Station:
              </label>
              <input
                id="gate-station-input"
                type="text"
                value={locationNote}
                onChange={(e) => setLocationNote(e.target.value)}
                className="w-full sm:w-64 h-9 px-3 rounded-lg bg-[#0c1328] border border-white/10 text-xs text-white focus:outline-none focus:border-oasis-cyan/60"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GATE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLocationNote(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors border ${
                    locationNote === preset
                      ? 'bg-oasis-cyan/15 text-oasis-cyan border-oasis-cyan/40'
                      : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* All Included Passes */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Included Passes ({(validatedTicket.allTickets || [validatedTicket]).length})
            </div>

            {(validatedTicket.allTickets || [validatedTicket]).map((tkt: any) => {
              const qtyVal = quantitiesByTicket[tkt.ticketId] ?? 1;
              const isBusy = admittingTicketId === tkt.ticketId;
              const pct =
                tkt.totalQuantity > 0
                  ? Math.min(100, Math.round((tkt.admittedCount / tkt.totalQuantity) * 100))
                  : 0;

              return (
                <div
                  key={tkt.ticketId}
                  className="p-4 rounded-xl bg-[#070b18] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-white">
                        {tkt.title}
                      </span>
                      <span className="font-mono text-[11px] text-oasis-cyan">
                        {tkt.ticketCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${getStatusBadgeClass(
                          tkt.status,
                        )}`}
                      >
                        {tkt.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>
                        Purchased: <strong className="text-white">{tkt.totalQuantity}</strong>
                      </span>
                      <span>
                        Admitted: <strong className="text-oasis-cyan">{tkt.admittedCount}</strong>
                      </span>
                      <span>
                        Remaining:{' '}
                        <strong className="text-oasis-yellow">{tkt.remainingAdmissions}</strong>
                      </span>
                    </div>

                    <div className="w-full max-w-xs h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-oasis-cyan transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {tkt.remainingAdmissions > 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center rounded-xl bg-[#0c1328] border border-white/10 overflow-hidden">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={isBusy || qtyVal <= 1}
                          onClick={() =>
                            setQuantitiesByTicket((prev) => ({
                              ...prev,
                              [tkt.ticketId]: Math.max(1, (prev[tkt.ticketId] || 1) - 1),
                            }))
                          }
                          className="h-10 w-9 flex items-center justify-center text-slate-300 hover:bg-white/10 disabled:opacity-40"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-black text-white tabular-nums">
                          {qtyVal}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={isBusy || qtyVal >= tkt.remainingAdmissions}
                          onClick={() =>
                            setQuantitiesByTicket((prev) => ({
                              ...prev,
                              [tkt.ticketId]: Math.min(
                                tkt.remainingAdmissions,
                                (prev[tkt.ticketId] || 1) + 1,
                              ),
                            }))
                          }
                          className="h-10 w-9 flex items-center justify-center text-slate-300 hover:bg-white/10 disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleExecuteCheckIn(tkt.ticketId)}
                        className="h-10 px-4 rounded-xl font-black text-xs bg-gradient-to-r from-emerald-400 to-oasis-cyan text-slate-950 flex items-center gap-1.5 whitespace-nowrap hover:brightness-110 disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Users className="w-3.5 h-3.5" />
                        )}
                        Admit {qtyVal}
                      </button>

                      {tkt.remainingAdmissions > 1 && qtyVal < tkt.remainingAdmissions && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleExecuteCheckIn(tkt.ticketId, tkt.remainingAdmissions)
                          }
                          className="h-10 px-3 rounded-xl font-bold text-xs bg-white/[0.06] hover:bg-white/[0.12] text-oasis-yellow border border-oasis-yellow/30 whitespace-nowrap"
                        >
                          Admit All ({tkt.remainingAdmissions})
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold self-start lg:self-center">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Fully Checked In
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {validatedTicket.playPasses?.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-white/10">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5 text-oasis-coral" />
                Included Play-Per-Play Credits
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {validatedTicket.playPasses.map((pp: any) => (
                  <div
                    key={pp.id}
                    className="p-3 rounded-xl bg-[#070b18] border border-white/10 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-white">Arcade / Play Credits</span>
                    <span className="font-black text-oasis-yellow tabular-nums">
                      {pp.remainingPlays} / {pp.totalPlays} plays left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {checkInReceipt && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex items-start sm:items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Admitted <strong>{checkInReceipt.quantityAdmittedNow}</strong> visitor(s) at{' '}
                <strong>{checkInReceipt.locationNote}</strong>. Total Admitted:{' '}
                {checkInReceipt.totalAdmittedSoFar} • Remaining: {checkInReceipt.remainingQuantity}{' '}
                • Status: <strong>{checkInReceipt.ticketStatus}</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

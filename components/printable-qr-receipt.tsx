'use client';

import React from 'react';
import { CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';

export interface PrintableTicketItem {
  id: string;
  ticketCode: string;
  title: string;
  visitorName?: string | null;
  remainingQuantity: number;
  totalQuantity: number;
  admittedCount?: number;
  status?: string;
  qrDataUrl?: string | null;
}

export interface PrintableQrReceiptProps {
  badgeLabel: string;
  heading?: string;
  bookingReference: string;
  customerEmail?: string | null;
  tickets: PrintableTicketItem[];
  showAdmissionBreakdown?: boolean;
  actions?: React.ReactNode;
}

export function PrintableQrReceipt({
  badgeLabel,
  heading = 'Your Digital QR Tickets Are Ready!',
  bookingReference,
  customerEmail,
  tickets,
  showAdmissionBreakdown = false,
  actions,
}: PrintableQrReceiptProps) {
  const masterTicket = tickets[0];
  if (!masterTicket) return null;

  return (
    <div className="oasis-print-sheet p-6 sm:p-8 print:p-6 rounded-3xl print:rounded-2xl bg-oasis-card print:bg-white border border-emerald-500/40 print:border-slate-300 space-y-6 print:space-y-4 shadow-2xl print:shadow-none text-white print:text-slate-900">
      {/* Official Print-Only Receipt Brand Header */}
      <div className="hidden print:flex items-center justify-between gap-4 pb-4 border-b-2 border-slate-900">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Oasis Amusement Park"
            className="w-11 h-11 rounded-full object-contain border border-slate-300"
          />
          <div>
            <div className="text-base font-black tracking-tight text-slate-900">
              OASIS GAMES ARCADE • ILE-IFE
            </div>
            <div className="text-[11px] font-medium text-slate-600">
              Plot 8, Lagere, Ile-Ife, Osun State • Tel / WhatsApp: 08034551546
            </div>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-400">
            Official Paid Pass
          </span>
          <div className="text-[10px] text-slate-500 mt-1">
            Issued {new Date().toLocaleDateString('en-NG')}
          </div>
        </div>
      </div>

      {/* Screen + Print Confirmation Title */}
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 print:h-10 print:w-10 rounded-2xl bg-emerald-500/20 print:bg-emerald-50 border border-emerald-500/40 print:border-emerald-300 flex items-center justify-center text-emerald-400 print:text-emerald-700 shrink-0">
          <CheckCircle2 className="w-7 h-7 print:w-5 print:h-5" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-emerald-700">
            {badgeLabel}
          </span>
          <h1 className="text-2xl sm:text-3xl print:text-xl font-black text-white print:text-slate-900">
            {heading}
          </h1>
        </div>
      </div>

      {/* Booking Meta Strip */}
      <div className="p-4 print:p-3.5 rounded-xl bg-oasis-navy print:bg-slate-50 border border-slate-800 print:border-slate-300 flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-2 text-xs text-slate-200 print:text-slate-700">
        <div>
          Booking Reference:{' '}
          <span className="font-mono font-black text-oasis-yellow print:text-slate-900 text-sm">
            {bookingReference}
          </span>
        </div>
        {customerEmail && (
          <div>
            Booked under:{' '}
            <span className="font-bold text-oasis-cyan print:text-slate-900">
              {customerEmail}
            </span>
          </div>
        )}
      </div>

      {/* Master QR + Passes Container */}
      <div className="p-6 print:p-4 rounded-2xl bg-oasis-navy print:bg-white border border-oasis-cyan/30 print:border-slate-300 flex flex-col md:flex-row print:flex-row items-center print:items-start gap-7 print:gap-5">
        <div className="flex flex-col items-center text-center space-y-2.5 print:space-y-1.5 flex-shrink-0">
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 print:bg-slate-100 text-emerald-300 print:text-slate-900 border border-emerald-500/30 print:border-slate-300">
            All-In-One Master QR Pass
          </span>
          {masterTicket.qrDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={masterTicket.qrDataUrl}
              alt={`QR ticket for ${bookingReference}`}
              className="w-48 h-48 sm:w-52 sm:h-52 print:w-40 print:h-40 rounded-2xl print:rounded-xl border-4 print:border-2 border-white print:border-slate-900 shadow-xl print:shadow-none bg-white"
            />
          )}
          <div className="font-mono text-sm print:text-xs font-black text-oasis-yellow print:text-slate-900">
            {bookingReference}
          </div>
          <div className="text-[11px] print:text-[10px] text-slate-400 print:text-slate-600 flex items-center gap-1 max-w-[200px]">
            <QrCode className="w-3.5 h-3.5 text-oasis-cyan print:text-slate-700 shrink-0" />
            <span>Scan once at the counter to load &amp; verify all passes</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-3 print:space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700">
            Included Passes ({tickets.length})
            {masterTicket.visitorName ? (
              <>
                {' '}
                • Visitor:{' '}
                <span className="text-white print:text-slate-900">
                  {masterTicket.visitorName}
                </span>
              </>
            ) : null}
          </div>

          <div className="space-y-2">
            {tickets.map((tkt) => (
              <div
                key={tkt.id}
                className="p-3.5 print:p-2.5 rounded-xl bg-oasis-card print:bg-slate-50 border border-slate-800 print:border-slate-300 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-white print:text-slate-900">
                    {tkt.title}
                  </div>
                  <div className="font-mono text-[11px] text-oasis-cyan print:text-slate-600">
                    {tkt.ticketCode}
                    {tkt.status ? ` • ${tkt.status}` : ''}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-black text-oasis-yellow print:text-slate-900">
                    {showAdmissionBreakdown
                      ? `Remaining: ${tkt.remainingQuantity}`
                      : `${tkt.remainingQuantity} / ${tkt.totalQuantity}`}
                  </span>
                  <div className="text-[10px] text-slate-400 print:text-slate-600">
                    {showAdmissionBreakdown
                      ? `Admitted: ${tkt.admittedCount ?? 0} / ${tkt.totalQuantity}`
                      : 'Valid Qty'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Print-Only Validity Footer */}
      <div className="hidden print:flex items-center justify-between gap-4 pt-3 border-t border-slate-300 text-[10px] text-slate-600">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          Present this pass at Oasis Games Arcade (Plot 8, Lagere) to collect or top up
          your VIP Access Card. Unused tokens never expire.
        </span>
        <span className="font-mono shrink-0">oasisamusementhub.com</span>
      </div>

      {/* Interactive Screen Buttons (Never Printed) */}
      {actions && (
        <div className="print:hidden flex flex-wrap gap-3 pt-4 border-t border-slate-800">
          {actions}
        </div>
      )}
    </div>
  );
}

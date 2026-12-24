'use client';

import React, { useState, useEffect } from 'react';
import {
  Gamepad2,
  BarChart3,
  Settings,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import { AdminActionModal, formatPaymentChannel, formatShortDateTime } from './admin-shared';

type PlayModalState =
  | { type: 'redeem'; entitlement: any; customerName: string }
  | { type: 'adjust'; entitlement: any; customerName: string }
  | null;

export function CustomersReportsTab() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [reports, setReports] = useState<any | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const [customerSearch, setCustomerSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const [dailyCap, setDailyCap] = useState<number>(500);
  const [holdMinutes, setHoldMinutes] = useState<number>(15);
  const [contactPhone, setContactPhone] = useState<string>('');
  const [savingSettings, setSavingSettings] = useState(false);

  const [playModal, setPlayModal] = useState<PlayModalState>(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [stationName, setStationName] = useState('Arcade Cabinet #04');
  const [deltaPlays, setDeltaPlays] = useState<number>(2);
  const [adjustReason, setAdjustReason] = useState('Courtesy bonus play adjustment');

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [custRes, repRes, setRes, logRes] = await Promise.all([
        apiClient<any[]>('/admin/customers'),
        apiClient<any>('/admin/reports'),
        apiClient<any>('/admin/settings'),
        apiClient<any[]>('/admin/audit-logs'),
      ]);
      setCustomers(custRes || []);
      setReports(repRes);
      setAuditLogs(logRes || []);
      if (setRes) {
        setDailyCap(setRes.dailyAdmissionCapacity || 500);
        setHoldMinutes(setRes.holdDurationMinutes || 15);
        setContactPhone(setRes.contactPhone || '');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load reports and settings');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleConfirmPlayModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playModal) return;

    setError(null);
    setMessage(null);
    try {
      setModalSubmitting(true);
      if (playModal.type === 'redeem') {
        if (!stationName.trim()) return;
        const res = await apiClient<any>('/play/redeem', {
          method: 'POST',
          body: JSON.stringify({
            entitlementId: playModal.entitlement.id,
            playsToRedeem: 1,
            stationIdentifier: stationName.trim(),
          }),
        });
        setMessage(
          `Redeemed 1 play at ${res.stationIdentifier}. Remaining balance: ${res.remainingPlays}`,
        );
      } else {
        if (!adjustReason.trim() || !deltaPlays) return;
        await apiClient('/play/admin/adjust', {
          method: 'POST',
          body: JSON.stringify({
            entitlementId: playModal.entitlement.id,
            deltaPlays: Number(deltaPlays),
            reason: adjustReason.trim(),
          }),
        });
        setMessage('Play-credit balance adjusted and recorded in AuditLog.');
      }
      setPlayModal(null);
      await loadAll();
    } catch (err: any) {
      setError(err.message || 'Operation failed');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      setSavingSettings(true);
      await apiClient('/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          dailyAdmissionCapacity: Number(dailyCap),
          holdDurationMinutes: Number(holdMinutes),
          contactPhone,
        }),
      });
      setMessage('Venue operational settings updated and logged in AuditLog.');
      await loadAll();
    } catch (err: any) {
      setError(err.message || 'Could not save venue settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredCustomers = customers.filter((c) => {
    if (!customerSearch.trim()) return true;
    const q = customerSearch.toLowerCase();
    const fullName = `${c.guestFirstName || c.user?.firstName || ''} ${
      c.guestLastName || c.user?.lastName || ''
    }`.toLowerCase();
    const email = (c.guestEmail || c.user?.email || '').toLowerCase();
    return fullName.includes(q) || email.includes(q);
  });

  const filteredLogs = auditLogs.filter((log) => {
    if (!auditSearch.trim()) return true;
    const q = auditSearch.toLowerCase();
    return (
      log.action?.toLowerCase().includes(q) ||
      log.entityType?.toLowerCase().includes(q) ||
      log.user?.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Revenue, Channel & Item Performance Reports */}
      {reports && (
        <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-6">
          <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-oasis-cyan" /> Revenue &amp;
            Operational Performance Reports
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-[#070b18] border border-emerald-500/20">
              <div className="text-xs text-slate-400">Today&apos;s Revenue</div>
              <div className="text-xl font-black text-emerald-400 mt-1 tabular-nums">
                {formatCurrency(reports.revenuePeriods.dailyMinor, 'NGN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {reports.revenuePeriods.dailyTransactions} verified payment(s)
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#070b18] border border-oasis-cyan/20">
              <div className="text-xs text-slate-400">7-Day Revenue</div>
              <div className="text-xl font-black text-oasis-cyan mt-1 tabular-nums">
                {formatCurrency(reports.revenuePeriods.weeklyMinor, 'NGN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {reports.revenuePeriods.weeklyTransactions} verified payment(s)
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#070b18] border border-oasis-yellow/20">
              <div className="text-xs text-slate-400">30-Day Revenue</div>
              <div className="text-xl font-black text-oasis-yellow mt-1 tabular-nums">
                {formatCurrency(reports.revenuePeriods.monthlyMinor, 'NGN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Online: {reports.channelSplit.onlineConfirmedBookings} • Walk-In:{' '}
                {reports.channelSplit.walkInConfirmedBookings}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-4 rounded-xl bg-[#070b18] border border-white/[0.08] space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-oasis-cyan">
                Revenue by Payment Channel
              </div>
              {(reports.paymentChannels || []).length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  No settled payments recorded in this period yet.
                </div>
              ) : (
                (() => {
                  const maxChan = Math.max(
                    1,
                    ...(reports.paymentChannels || []).map(
                      (x: any) => x.totalAmountMinor || 0,
                    ),
                  );
                  return (reports.paymentChannels || []).map((c: any) => {
                    const pct = Math.min(
                      100,
                      Math.round(((c.totalAmountMinor || 0) / maxChan) * 100),
                    );
                    return (
                      <div
                        key={c.channel}
                        className="space-y-1.5 py-1.5 border-b border-white/[0.06] last:border-b-0"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-300 truncate">
                            {formatPaymentChannel(c.channel)} ({c.transactionCount} tx)
                          </span>
                          <span className="font-bold text-white tabular-nums flex-shrink-0">
                            {formatCurrency(c.totalAmountMinor, 'NGN')}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-oasis-purple to-oasis-cyan transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#070b18] border border-white/[0.08] space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-oasis-yellow">
                Top Performing Attractions &amp; Passes
              </div>
              {(reports.itemPerformance || []).length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  No confirmed ticket or package sales recorded yet.
                </div>
              ) : (
                (() => {
                  const topItems = (reports.itemPerformance || []).slice(0, 6);
                  const maxItem = Math.max(
                    1,
                    ...topItems.map((x: any) => x.totalRevenueMinor || 0),
                  );
                  return topItems.map((it: any, i: number) => {
                    const pct = Math.min(
                      100,
                      Math.round(((it.totalRevenueMinor || 0) / maxItem) * 100),
                    );
                    return (
                      <div
                        key={i}
                        className="space-y-1.5 py-1.5 border-b border-white/[0.06] last:border-b-0"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-300 truncate min-w-0 flex-1">
                            {it.itemName} ({it.totalUnitsSold} sold)
                          </span>
                          <span className="font-bold text-oasis-yellow tabular-nums flex-shrink-0">
                            {formatCurrency(it.totalRevenueMinor, 'NGN')}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-oasis-coral to-oasis-yellow transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()
              )}
            </div>
          </div>
        </div>
      )}

      {/* Customers & Play-Credit Terminal */}
      <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-oasis-yellow flex-shrink-0" />
            Customers &amp; Play Credits ({customers.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search guest name or email..."
              className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-oasis-cyan/60"
            />
          </div>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {filteredCustomers.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-xs text-slate-400">
              No matching customer records found.
            </div>
          ) : (
            filteredCustomers.map((c) => {
              const name =
                `${c.guestFirstName || c.user?.firstName || ''} ${
                  c.guestLastName || c.user?.lastName || ''
                }`.trim() || 'Visitor';
              const email = c.guestEmail || c.user?.email || 'Guest';
              return (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-[#070b18] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white text-sm truncate">{name}</div>
                    <div className="text-slate-400 truncate">
                      {email} • {c._count?.bookings || 0} booking(s)
                    </div>
                  </div>

                  {(c.playEntitlements || []).length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {c.playEntitlements.map((ent: any) => (
                        <div
                          key={ent.id}
                          className="p-2.5 rounded-xl bg-[#0c1328] border border-white/10 flex flex-wrap items-center gap-2"
                        >
                          <span className="text-oasis-cyan font-bold">
                            {ent.attraction?.name}:
                          </span>
                          <span className="font-black text-oasis-yellow tabular-nums">
                            {ent.remainingPlays} plays
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setStationName('Arcade Cabinet #04');
                              setPlayModal({
                                type: 'redeem',
                                entitlement: ent,
                                customerName: name,
                              });
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/35 font-bold"
                          >
                            -1 Redeem
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeltaPlays(2);
                              setAdjustReason('Courtesy bonus play adjustment');
                              setPlayModal({
                                type: 'adjust',
                                entitlement: ent,
                                customerName: name,
                              });
                            }}
                            className="px-2.5 py-1 rounded-lg bg-oasis-purple/25 hover:bg-oasis-purple/40 text-white border border-oasis-purple/40 font-bold"
                          >
                            ± Adjust
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Park Settings & Immutable Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-5 p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4"
        >
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-oasis-cyan" /> Configurable Park
            Settings
          </h3>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Daily General Admission Visitor Limit
            </label>
            <input
              type="number"
              min={10}
              value={dailyCap}
              onChange={(e) => setDailyCap(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Checkout Hold Duration (Minutes)
            </label>
            <input
              type="number"
              min={5}
              max={60}
              value={holdMinutes}
              onChange={(e) => setHoldMinutes(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Venue Contact Phone
            </label>
            <input
              type="text"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="w-full h-10 rounded-xl font-black text-xs bg-gradient-to-r from-oasis-purple to-oasis-coral text-white hover:brightness-110 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {savingSettings && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Operational Settings
          </button>
        </form>

        <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-oasis-coral flex-shrink-0" />
              Audit Logs ({auditLogs.length})
            </h3>
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Filter actions/staff..."
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1 text-xs">
            {filteredLogs.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-slate-400">
                No audit log events match this filter.
              </div>
            ) : (
              filteredLogs.map((log) => {
                const expanded = expandedLogId === log.id;
                return (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-[#070b18] border border-white/[0.08] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-oasis-yellow">
                        {log.action}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatShortDateTime(log.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-slate-300">
                      <span className="truncate">
                        Entity: <strong>{log.entityType}</strong> •{' '}
                        <span className="text-oasis-cyan">
                          {log.user?.email || 'System / Webhook'}
                        </span>
                      </span>
                      {log.detailsJson && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLogId(expanded ? null : log.id)
                          }
                          className="inline-flex items-center gap-0.5 text-[11px] text-slate-400 hover:text-white flex-shrink-0"
                        >
                          Details
                          {expanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    {expanded && log.detailsJson && (
                      <pre className="p-2.5 rounded-lg bg-[#0c1328] border border-white/10 font-mono text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap break-all">
                        {log.detailsJson}
                      </pre>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Play Credit Modal (replaces native browser prompt) */}
      <AdminActionModal
        open={Boolean(playModal)}
        title={
          playModal?.type === 'redeem'
            ? `Redeem 1 Play — ${playModal.entitlement.attraction?.name || 'Arcade'}`
            : playModal
              ? `Adjust Balance — ${playModal.entitlement.attraction?.name || 'Arcade'}`
              : ''
        }
        subtitle={
          playModal
            ? `Guest: ${playModal.customerName} • Current balance: ${playModal.entitlement.remainingPlays} plays`
            : undefined
        }
        confirmLabel={
          playModal?.type === 'redeem' ? 'Confirm -1 Play' : 'Save Balance Adjustment'
        }
        confirmTone={playModal?.type === 'redeem' ? 'emerald' : 'purple'}
        submitting={modalSubmitting}
        onClose={() => setPlayModal(null)}
        onConfirm={handleConfirmPlayModal}
      >
        {playModal?.type === 'redeem' ? (
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Machine / Station Identifier *
            </label>
            <input
              type="text"
              required
              value={stationName}
              onChange={(e) => setStationName(e.target.value)}
              placeholder="e.g. Arcade Cabinet #04"
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
            />
          </div>
        ) : (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Credit Delta (e.g. +2 bonus or -1 deduction) *
              </label>
              <input
                type="number"
                required
                value={deltaPlays}
                onChange={(e) => setDeltaPlays(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Audit Reason *
              </label>
              <input
                type="text"
                required
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
              />
            </div>
          </>
        )}
      </AdminActionModal>
    </div>
  );
}

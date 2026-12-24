'use client';

import React, { useEffect, useState } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertCircle,
  X,
  CreditCard,
  ReceiptText,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import {
  AdminActionModal,
  formatPaymentChannel,
  formatShortDateTime,
  getStatusBadgeClass,
} from './admin-shared';

const STATUS_PILLS = [
  { value: '', label: 'All' },
  { value: 'AWAITING_PAYMENT', label: 'Awaiting Payment' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PARTIALLY_CHECKED_IN', label: 'Partial Check-In' },
  { value: 'CHECKED_IN', label: 'Checked In' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REFUNDED', label: 'Refunded' },
];

type BookingModalState =
  | { type: 'verify'; booking: any }
  | { type: 'cancel'; booking: any }
  | { type: 'refund'; booking: any }
  | null;

export function BookingsPaymentsTab() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'bookings' | 'payments'>('bookings');
  const [loading, setLoading] = useState<boolean>(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Action modal state
  const [modal, setModal] = useState<BookingModalState>(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [offlineChannel, setOfflineChannel] = useState<
    'OFFLINE_BANK_TRANSFER' | 'OFFLINE_POS' | 'OFFLINE_CASH'
  >('OFFLINE_BANK_TRANSFER');
  const [modalInput, setModalInput] = useState('');

  const loadData = async (overrideSearch?: string) => {
    try {
      setLoading(true);
      const qParams = new URLSearchParams();
      if (statusFilter) qParams.set('status', statusFilter);
      const effectiveSearch = (overrideSearch ?? searchQuery).trim();
      if (effectiveSearch) qParams.set('search', effectiveSearch);

      const [bData, pData] = await Promise.all([
        apiClient<any[]>(`/admin/bookings?${qParams.toString()}`),
        apiClient<any[]>('/admin/payments'),
      ]);
      setBookings(bData || []);
      setPayments(pData || []);
    } catch (err: any) {
      setError(err.message || 'Unable to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const openModal = (next: BookingModalState) => {
    setError(null);
    setMessage(null);
    if (!next) {
      setModal(null);
      return;
    }
    if (next.type === 'verify') {
      setOfflineChannel('OFFLINE_BANK_TRANSFER');
      setModalInput('Verified Bank Transfer / POS Slip');
    } else if (next.type === 'cancel') {
      setModalInput('Customer requested cancellation');
    } else {
      setModalInput('Approved refund per park policy');
    }
    setModal(next);
  };

  const handleConfirmModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal || !modalInput.trim()) return;

    setError(null);
    setMessage(null);
    try {
      setModalSubmitting(true);
      const { booking } = modal;
      if (modal.type === 'verify') {
        await apiClient('/payments/admin/offline', {
          method: 'POST',
          body: JSON.stringify({
            bookingReference: booking.reference,
            channel: offlineChannel,
            amountMinor: booking.totalAmountMinor,
            receiptNote: modalInput.trim(),
          }),
        });
        setMessage(`Offline payment verified and passes issued for ${booking.reference}.`);
      } else if (modal.type === 'cancel') {
        await apiClient(`/admin/bookings/${encodeURIComponent(booking.id)}/cancel`, {
          method: 'POST',
          body: JSON.stringify({ reason: modalInput.trim() }),
        });
        setMessage(`Booking ${booking.reference} cancelled and capacity released.`);
      } else {
        await apiClient(`/admin/bookings/${encodeURIComponent(booking.id)}/refund`, {
          method: 'POST',
          body: JSON.stringify({ reason: modalInput.trim() }),
        });
        setMessage(`Refund recorded and capacity released for ${booking.reference}.`);
      }
      setModal(null);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Operation failed. Please verify and try again.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const renderBookingActions = (b: any) => (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {b.status === 'AWAITING_PAYMENT' && (
        <button
          type="button"
          onClick={() => openModal({ type: 'verify', booking: b })}
          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-[11px] font-bold hover:bg-emerald-500/25 transition-colors"
        >
          Verify Payment
        </button>
      )}
      {(b.status === 'AWAITING_PAYMENT' || b.status === 'CONFIRMED') && (
        <button
          type="button"
          onClick={() => openModal({ type: 'cancel', booking: b })}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/35 text-[11px] font-bold hover:bg-rose-500/25 transition-colors"
        >
          <XCircle className="w-3 h-3" /> Cancel
        </button>
      )}
      {(b.status === 'CONFIRMED' || b.status === 'PARTIALLY_CHECKED_IN') && (
        <button
          type="button"
          onClick={() => openModal({ type: 'refund', booking: b })}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/35 text-[11px] font-bold hover:bg-amber-500/25 transition-colors"
        >
          <RotateCcw className="w-3 h-3" /> Refund
        </button>
      )}
    </div>
  );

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

      {/* Sub-view Switcher: Bookings vs Ledger */}
      <div className="inline-flex p-1 rounded-xl bg-[#0a1022] border border-white/10">
        <button
          type="button"
          onClick={() => setViewMode('bookings')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
            viewMode === 'bookings'
              ? 'bg-oasis-purple text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ReceiptText className="w-3.5 h-3.5" />
          All Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setViewMode('payments')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
            viewMode === 'payments'
              ? 'bg-oasis-purple text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          Payment Ledger ({payments.length})
        </button>
      </div>

      {viewMode === 'bookings' ? (
        <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-5">
          {/* Header + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-oasis-cyan">
                Reservations &amp; Refunds
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white">
                Customer Bookings ({bookings.length})
              </h2>
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadData()}
                  placeholder="Search ref, name, or email..."
                  className="w-full h-10 pl-8 pr-8 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-oasis-cyan/60"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchQuery('');
                      void loadData('');
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => loadData()}
                className="h-10 px-4 rounded-xl text-xs font-bold bg-oasis-purple hover:brightness-110 text-white whitespace-nowrap"
              >
                Search
              </button>
            </div>
          </div>

          {/* Filter Chips (scrollable on mobile) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {STATUS_PILLS.map((pill) => {
              const active = statusFilter === pill.value;
              return (
                <button
                  key={pill.value || 'all'}
                  type="button"
                  onClick={() => setStatusFilter(pill.value)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-colors ${
                    active
                      ? 'bg-oasis-cyan/15 text-oasis-cyan border-oasis-cyan/45'
                      : 'bg-[#070b18] text-slate-400 border-white/10 hover:text-white'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Loading bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div className="py-12 px-4 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-xs text-slate-400">
              No bookings match the current filter.
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="space-y-3 md:hidden">
                {bookings.map((b) => {
                  const custEmail =
                    b.customer?.guestEmail || b.customer?.user?.email || 'Guest';
                  const custName = `${
                    b.customer?.guestFirstName || b.customer?.user?.firstName || ''
                  } ${
                    b.customer?.guestLastName || b.customer?.user?.lastName || ''
                  }`.trim();
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-[#070b18] border border-white/10 space-y-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono font-bold text-oasis-yellow">
                            {b.reference}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {formatShortDateTime(b.createdAt)}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border flex-shrink-0 ${getStatusBadgeClass(
                            b.status,
                          )}`}
                        >
                          {b.status}
                        </span>
                      </div>

                      <div>
                        <div className="font-bold text-white">{custName || 'Guest'}</div>
                        <div className="text-[11px] text-slate-400 truncate">{custEmail}</div>
                      </div>

                      <div className="text-[11px] text-slate-300 bg-white/[0.03] px-3 py-2 rounded-lg">
                        {(b.items || [])
                          .map((i: any) => `${i.quantity}× ${i.itemName}`)
                          .join(', ') || 'Park booking'}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/[0.07]">
                        <div className="font-black text-sm text-white tabular-nums">
                          {formatCurrency(b.totalAmountMinor, b.currency)}
                        </div>
                        {renderBookingActions(b)}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 uppercase text-[11px]">
                      <th className="py-3 pr-3">Reference</th>
                      <th className="py-3 pr-3">Customer</th>
                      <th className="py-3 pr-3">Items</th>
                      <th className="py-3 pr-3">Amount</th>
                      <th className="py-3 pr-3">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {bookings.map((b) => {
                      const custEmail =
                        b.customer?.guestEmail || b.customer?.user?.email || 'Guest';
                      const custName = `${
                        b.customer?.guestFirstName || b.customer?.user?.firstName || ''
                      } ${
                        b.customer?.guestLastName || b.customer?.user?.lastName || ''
                      }`.trim();
                      return (
                        <tr key={b.id} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 pr-3 whitespace-nowrap">
                            <div className="font-mono font-bold text-oasis-yellow">
                              {b.reference}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {formatShortDateTime(b.createdAt)}
                            </div>
                          </td>
                          <td className="py-3.5 pr-3 max-w-[200px]">
                            <div className="font-bold text-white truncate">
                              {custName || 'Guest'}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {custEmail}
                            </div>
                          </td>
                          <td className="py-3.5 pr-3 text-slate-300 max-w-xs truncate">
                            {(b.items || [])
                              .map((i: any) => `${i.quantity}× ${i.itemName}`)
                              .join(', ')}
                          </td>
                          <td className="py-3.5 pr-3 font-black text-white tabular-nums whitespace-nowrap">
                            {formatCurrency(b.totalAmountMinor, b.currency)}
                          </td>
                          <td className="py-3.5 pr-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${getStatusBadgeClass(
                                b.status,
                              )}`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right whitespace-nowrap">
                            {renderBookingActions(b)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Payment Ledger View */
        <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-oasis-yellow">
              Financial Ledger
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Recent Payment &amp; Reconciliation Records ({payments.length})
            </h2>
          </div>

          {payments.length === 0 ? (
            <div className="py-12 px-4 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-xs text-slate-400">
              No payment records logged yet.
            </div>
          ) : (
            <>
              {/* Mobile Card Ledger */}
              <div className="space-y-3 md:hidden">
                {payments.slice(0, 30).map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-[#070b18] border border-white/10 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-oasis-cyan font-bold truncate">
                          {p.providerReference}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Booking: <span className="text-oasis-yellow font-mono">{p.booking?.reference}</span> •{' '}
                          {formatShortDateTime(p.createdAt)}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border flex-shrink-0 ${getStatusBadgeClass(
                          p.status,
                        )}`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/[0.07]">
                      <span className="text-slate-400">
                        {p.offlineReceiptNote || formatPaymentChannel(p.channel)}
                      </span>
                      <span className="font-black text-sm text-white tabular-nums">
                        {formatCurrency(p.amountMinor, p.currency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Ledger Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 uppercase text-[11px]">
                      <th className="py-2.5 pr-3">Provider Ref</th>
                      <th className="py-2.5 pr-3">Booking</th>
                      <th className="py-2.5 pr-3">Channel</th>
                      <th className="py-2.5 pr-3">Amount</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5">Notes / Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {payments.slice(0, 30).map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-3 pr-3 font-mono text-oasis-cyan">
                          {p.providerReference}
                        </td>
                        <td className="py-3 pr-3 font-mono text-oasis-yellow font-bold">
                          {p.booking?.reference}
                        </td>
                        <td className="py-3 pr-3 text-slate-300">
                          {formatPaymentChannel(p.channel)}
                        </td>
                        <td className="py-3 pr-3 font-black text-white tabular-nums">
                          {formatCurrency(p.amountMinor, p.currency)}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${getStatusBadgeClass(
                              p.status,
                            )}`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 text-slate-400">
                          <div>{p.offlineReceiptNote || formatPaymentChannel(p.channel)}</div>
                          <div className="text-[10px] text-slate-500">
                            {formatShortDateTime(p.createdAt)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Confirmation Action Modal (replaces native browser window.prompt) */}
      <AdminActionModal
        open={Boolean(modal)}
        title={
          modal?.type === 'verify'
            ? `Verify Payment — ${modal.booking.reference}`
            : modal?.type === 'cancel'
              ? `Cancel Booking — ${modal.booking.reference}`
              : modal?.type === 'refund'
                ? `Issue Refund — ${modal.booking.reference}`
                : ''
        }
        subtitle={
          modal
            ? `Amount: ${formatCurrency(
                modal.booking.totalAmountMinor,
                modal.booking.currency,
              )}`
            : undefined
        }
        confirmLabel={
          modal?.type === 'verify'
            ? 'Confirm Payment & Issue Passes'
            : modal?.type === 'cancel'
              ? 'Cancel Booking'
              : 'Record Refund'
        }
        confirmTone={
          modal?.type === 'verify'
            ? 'emerald'
            : modal?.type === 'cancel'
              ? 'rose'
              : 'amber'
        }
        submitting={modalSubmitting}
        onClose={() => openModal(null)}
        onConfirm={handleConfirmModal}
      >
        {modal?.type === 'verify' && (
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Payment Method
            </label>
            <select
              value={offlineChannel}
              onChange={(e) => setOfflineChannel(e.target.value as any)}
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
            >
              <option value="OFFLINE_BANK_TRANSFER">Bank Transfer</option>
              <option value="OFFLINE_POS">POS Terminal Slip</option>
              <option value="OFFLINE_CASH">Cash Counter</option>
            </select>
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            {modal?.type === 'verify'
              ? 'Transfer Reference / Slip Note *'
              : modal?.type === 'cancel'
                ? 'Cancellation Reason *'
                : 'Audit Reason for Refund *'}
          </label>
          <input
            type="text"
            required
            value={modalInput}
            onChange={(e) => setModalInput(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white focus:outline-none focus:border-oasis-cyan/70"
          />
        </div>
      </AdminActionModal>
    </div>
  );
}

'use client';

import React, { useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

export function getStatusBadgeClass(status?: string): string {
  const s = (status || '').toUpperCase();
  if (
    s === 'CONFIRMED' ||
    s === 'SUCCESS' ||
    s === 'CHECKED_IN' ||
    s === 'ADMITTED' ||
    s === 'SENT' ||
    s === 'ACTIVE'
  ) {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
  }
  if (
    s === 'AWAITING_PAYMENT' ||
    s === 'PENDING' ||
    s === 'PARTIALLY_CHECKED_IN' ||
    s === 'ISSUED'
  ) {
    return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
  }
  if (
    s === 'REQUIRES_REVIEW' ||
    s === 'CANCELLED' ||
    s === 'FAILED' ||
    s === 'EXPIRED'
  ) {
    return 'bg-rose-500/15 text-rose-300 border-rose-500/35';
  }
  if (s === 'REFUNDED') {
    return 'bg-purple-500/15 text-purple-300 border-purple-500/35';
  }
  return 'bg-slate-800/80 text-slate-300 border-slate-700';
}

export function formatPaymentChannel(channel?: string): string {
  switch (channel) {
    case 'ONLINE_BACHS':
      return 'Bachs Online';
    case 'ONLINE_GEMRAILS':
      return 'GemRails Online';
    case 'ONLINE_PAYSTACK':
      return 'Paystack Online';
    case 'OFFLINE_BANK_TRANSFER':
      return 'Bank Transfer';
    case 'OFFLINE_POS':
      return 'POS Terminal';
    case 'OFFLINE_CASH':
      return 'Cash Counter';
    default:
      return channel || 'Online Gateway';
  }
}

export function formatShortDateTime(value?: string | Date | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-NG', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface AdminActionModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  confirmLabel: string;
  confirmTone?: 'emerald' | 'purple' | 'amber' | 'rose';
  submitting?: boolean;
  onClose: () => void;
  onConfirm: (e: React.FormEvent) => void | Promise<void>;
  children: React.ReactNode;
}

export function AdminActionModal({
  open,
  title,
  subtitle,
  confirmLabel,
  confirmTone = 'purple',
  submitting = false,
  onClose,
  onConfirm,
  children,
}: AdminActionModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const toneClass =
    confirmTone === 'emerald'
      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
      : confirmTone === 'amber'
        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
        : confirmTone === 'rose'
          ? 'bg-rose-500 hover:bg-rose-400 text-white'
          : 'bg-gradient-to-r from-oasis-purple to-oasis-cyan hover:brightness-110 text-white';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={() => !submitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-action-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0c1224] border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/10">
          <div className="min-w-0">
            <h3
              id="admin-action-modal-title"
              className="text-base font-black text-white truncate"
            >
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-slate-400 mt-0.5 break-words">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onConfirm} className="p-5 space-y-4">
          {children}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 transition-all disabled:opacity-60 ${toneClass}`}
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

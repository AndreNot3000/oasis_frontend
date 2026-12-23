'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  CreditCard,
  Loader2,
  Printer,
  Search,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PrintableQrReceipt } from '@/components/printable-qr-receipt';
import { apiClient } from '@/lib/api-client';

const POLL_INTERVAL_MS = 3500;
const MAX_ATTEMPTS = 24;

type Provider = 'bachs' | 'gemrails';
type Phase = 'checking' | 'verified' | 'review' | 'failed' | 'timeout' | 'error';

const PROVIDER_COPY: Record<
  Provider,
  {
    badgeLabel: string;
    waitingHeading: string;
    waitingBody: string;
  }
> = {
  bachs: {
    badgeLabel: 'Card / Bank Payment Confirmed & Paid',
    waitingHeading: 'Confirming your card / bank transfer',
    waitingBody:
      'We are confirming your payment with Bachs and generating your QR passes. This usually takes just a few seconds.',
  },
  gemrails: {
    badgeLabel: 'Stablecoin Payment Confirmed & Paid',
    waitingHeading: 'Confirming your stablecoin payment',
    waitingBody:
      'We are waiting for the network to confirm your USDT / USDC transfer. This usually takes under a minute. Please keep this page open.',
  },
};

function PaymentReturnInner({ provider }: { provider: Provider }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingParam = searchParams.get('booking') || '';
  const payRefRaw = searchParams.get('pay') || searchParams.get('checkout_id') || '';
  const payRef = payRefRaw.split('?')[0];

  const [resolvedBooking, setResolvedBooking] = useState<string>(bookingParam);
  const [phase, setPhase] = useState<Phase>('checking');
  const [message, setMessage] = useState<string>('');
  const [attempt, setAttempt] = useState(0);
  const [tickets, setTickets] = useState<any[]>([]);
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelled = useRef(false);

  const copy = PROVIDER_COPY[provider];

  const getStoredBooking = useCallback(() => {
    if (resolvedBooking) return resolvedBooking;
    if (bookingParam) return bookingParam;
    try {
      return sessionStorage.getItem('oasis_pay_booking') || '';
    } catch {
      return '';
    }
  }, [resolvedBooking, bookingParam]);

  const lookupHref = useCallback(
    (emailOverride?: string, bookingOverride?: string) => {
      let storedEmail = emailOverride || customerEmail || '';
      if (!storedEmail) {
        try {
          storedEmail =
            sessionStorage.getItem('oasis_pay_email') ||
            sessionStorage.getItem('oasis_gr_email') ||
            '';
        } catch {
          storedEmail = '';
        }
      }
      const refVal = bookingOverride || getStoredBooking();
      const qs = new URLSearchParams();
      if (refVal) qs.set('ref', refVal);
      if (storedEmail) qs.set('email', storedEmail);
      const query = qs.toString();
      return query ? `/lookup?${query}` : '/lookup';
    },
    [customerEmail, getStoredBooking],
  );

  useEffect(() => {
    if (!resolvedBooking) {
      const stored = getStoredBooking();
      if (stored) setResolvedBooking(stored);
    }
  }, [resolvedBooking, getStoredBooking]);

  useEffect(() => {
    cancelled.current = false;
    if (!payRef) {
      setPhase('error');
      setMessage('This payment link is incomplete. Use the booking lookup to check your tickets.');
      return;
    }

    let tries = 0;
    const check = async () => {
      if (cancelled.current) return;
      tries += 1;
      setAttempt(tries);
      try {
        const res = await apiClient<any>(`/payments/verify/${encodeURIComponent(payRef)}`);
        if (cancelled.current) return;

        const refFromApi = res?.bookingReference || '';
        if (refFromApi) setResolvedBooking(refFromApi);

        if (res?.verified) {
          const emailVal = res?.customerEmail || '';
          if (emailVal) setCustomerEmail(emailVal);

          if (Array.isArray(res?.tickets) && res.tickets.length > 0) {
            setTickets(res.tickets);
            setPhase('verified');
            return;
          }

          setPhase('verified');
          timer.current = setTimeout(
            () => router.replace(lookupHref(emailVal, refFromApi)),
            1200,
          );
          return;
        }
        if (res?.status === 'REQUIRES_REVIEW') {
          setPhase('review');
          setMessage(res.message || 'Your payment needs a quick manual review by our team.');
          return;
        }
        if (res?.status === 'FAILED') {
          setPhase('failed');
          setMessage(res.message || 'This checkout session was cancelled or expired before payment completed.');
          return;
        }
      } catch (err: any) {
        if (cancelled.current) return;
        setMessage(err?.message || '');
      }
      if (tries >= MAX_ATTEMPTS) {
        setPhase('timeout');
        return;
      }
      timer.current = setTimeout(check, POLL_INTERVAL_MS);
    };

    check();
    return () => {
      cancelled.current = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [payRef, router, lookupHref]);

  const masterTicket = tickets[0];
  const displayBooking = resolvedBooking || bookingParam;

  return (
    <div className="max-w-4xl w-full mx-auto px-6 py-12 sm:py-16 print:p-0">
      {phase === 'verified' && masterTicket ? (
        <PrintableQrReceipt
          badgeLabel={copy.badgeLabel}
          bookingReference={displayBooking}
          customerEmail={customerEmail}
          tickets={tickets}
          actions={
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-oasis-purple text-white hover:opacity-90 transition-opacity"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF Passes
              </button>
              <Link
                href={lookupHref()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-oasis-navy text-oasis-cyan border border-slate-700 hover:border-oasis-cyan/60 transition-colors"
              >
                <Search className="w-4 h-4" /> Open in Ticket Lookup
              </Link>
              <Link
                href="/book"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-white/5 text-slate-200 border border-white/10 hover:bg-white/10 transition-colors"
              >
                Book Another Visit
              </Link>
            </>
          }
        />
      ) : (
        <div className="max-w-xl mx-auto p-8 rounded-3xl bg-oasis-card border border-slate-800 text-center space-y-5">
          {phase === 'checking' && (
            <>
              <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                <Loader2 className="w-7 h-7 animate-spin" />
              </div>
              <h1 className="text-2xl font-black text-white">{copy.waitingHeading}</h1>
              <p className="text-sm text-slate-300">{copy.waitingBody}</p>
              <p className="text-xs text-slate-500" aria-live="polite">
                Check {attempt} of {MAX_ATTEMPTS}
                {message ? ` • ${message}` : ''}
              </p>
            </>
          )}

          {phase === 'verified' && (
            <>
              <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-black text-white">Payment confirmed</h1>
              <p className="text-sm text-slate-300">Taking you to your QR tickets...</p>
              <Link
                href={lookupHref()}
                className="inline-flex px-5 py-3 rounded-xl font-bold text-sm bg-emerald-400 text-oasis-navy"
              >
                View my tickets
              </Link>
            </>
          )}

          {phase === 'review' && (
            <>
              <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-300">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-black text-white">We received your payment</h1>
              <p className="text-sm text-slate-300">{message}</p>
              {displayBooking && (
                <p className="text-xs text-slate-400">
                  Booking reference:{' '}
                  <span className="font-mono text-oasis-yellow">{displayBooking}</span>
                </p>
              )}
            </>
          )}

          {phase === 'failed' && (
            <>
              <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-300">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-black text-white">Payment was not completed</h1>
              <p className="text-sm text-slate-300">{message}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href={lookupHref()}
                  className="px-5 py-3 rounded-xl font-bold text-sm bg-emerald-400 text-oasis-navy"
                >
                  Resume payment in Lookup
                </Link>
                <Link
                  href="/book"
                  className="px-5 py-3 rounded-xl font-bold text-sm border border-slate-600 text-white"
                >
                  Start a new booking
                </Link>
              </div>
            </>
          )}

          {phase === 'timeout' && (
            <>
              <div className="mx-auto h-14 w-14 rounded-2xl bg-slate-700/40 border border-slate-600 flex items-center justify-center text-oasis-cyan">
                {provider === 'gemrails' ? (
                  <Coins className="w-7 h-7" />
                ) : (
                  <CreditCard className="w-7 h-7" />
                )}
              </div>
              <h1 className="text-2xl font-black text-white">Still waiting for confirmation</h1>
              <p className="text-sm text-slate-300">
                We have not seen the payment settle yet. If you already paid, your tickets will
                appear under your booking as soon as confirmation arrives. You do not need to pay
                again.
              </p>
              {displayBooking && (
                <p className="text-xs text-slate-400">
                  Booking reference:{' '}
                  <span className="font-mono text-oasis-yellow">{displayBooking}</span>
                </p>
              )}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-5 py-3 rounded-xl font-bold text-sm bg-emerald-400 text-oasis-navy"
                >
                  Check again
                </button>
                <Link
                  href={lookupHref()}
                  className="px-5 py-3 rounded-xl font-bold text-sm border border-slate-600 text-white"
                >
                  Open booking lookup
                </Link>
              </div>
            </>
          )}

          {phase === 'error' && (
            <>
              <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-300">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-black text-white">We couldn&apos;t check this payment</h1>
              <p className="text-sm text-slate-300">{message}</p>
              <Link
                href="/lookup"
                className="inline-flex px-5 py-3 rounded-xl font-bold text-sm bg-oasis-cyan text-oasis-navy"
              >
                Go to booking lookup
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function PaymentReturnView({ provider }: { provider: Provider }) {
  return (
    <div className="flex flex-col min-h-screen bg-oasis-navy print:bg-white print:min-h-0">
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-xl mx-auto px-6 py-16">
              <div className="h-64 rounded-3xl bg-oasis-card/60 animate-pulse" />
            </div>
          }
        >
          <PaymentReturnInner provider={provider} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

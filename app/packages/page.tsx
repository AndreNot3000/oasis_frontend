'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Coins,
  CreditCard,
  Users,
  Ticket,
  Sparkles,
  ShieldCheck,
  Infinity as InfinityIcon,
  Zap,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PackageGridSkeleton } from '@/components/oasis-skeleton';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';

const SHARING_GUIDE: Record<string, { tokens: number; sharing: string; badge?: string }> = {
  'arcade-50-tokens': { tokens: 50, sharing: '1–2 Persons Sharing', badge: 'Starter' },
  'arcade-100-tokens': { tokens: 100, sharing: '3–4 Persons Sharing', badge: 'Popular' },
  'arcade-150-tokens': { tokens: 150, sharing: '5–6 Persons Sharing' },
  'arcade-200-tokens': { tokens: 200, sharing: '7–8 Persons Sharing', badge: 'Best Value' },
  'arcade-250-tokens': { tokens: 250, sharing: '9–10 Persons Sharing' },
  'arcade-300-tokens': { tokens: 300, sharing: '11–14 Persons Sharing', badge: 'Group Mega' },
};

export default function PackagesPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient<any[]>('/packages')
      .then((res) => setPackages(res || []))
      .catch((err) => setError(err.message || 'Unable to load packages'))
      .finally(() => setLoading(false));
  }, []);

  const topupPackage = packages.find((p) => p.slug === 'topup-30-tokens');
  const mainPackages = packages.filter((p) => p.slug !== 'topup-30-tokens');

  return (
    <div className="flex flex-col min-h-screen bg-oasis-navy">
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 space-y-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oasis-yellow/10 border border-oasis-yellow/30 text-oasis-yellow text-xs font-bold uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Oasis Games Arcade Price List
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white">
            Arcade Token Packages &amp; VIP Card
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
            Individual arcade games are played exclusively using tokens loaded onto your
            Oasis VIP Access Card. Unused tokens stay on your card and can be used
            anytime, any day.
          </p>
        </div>

        {/* Mandatory VIP Access Card Callout */}
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-[#0d1433] via-[#131a42] to-[#1a1338] border border-oasis-yellow/40 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oasis-yellow/15 border border-oasis-yellow/40 text-oasis-yellow text-xs font-black uppercase">
              <CreditCard className="w-3.5 h-3.5" /> Required for Every New Customer
            </div>
            <h2 className="text-2xl font-black text-white">
              VIP Card / Access Card — ₦5,000 each
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Every new customer purchases a VIP Access Card. Your chosen token package
              and future top-ups are loaded straight onto your card—and you can play
              anytime, any day as long as tokens remain on it.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <InfinityIcon className="w-4 h-4" /> Never expires while tokens remain
            </div>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm bg-gradient-to-r from-oasis-yellow via-amber-400 to-oasis-orange text-oasis-navy shadow-lg hover:scale-[1.02] transition-transform"
            >
              <Ticket className="w-4 h-4" /> Buy Card &amp; Tokens
            </Link>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/40 text-red-200 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <PackageGridSkeleton count={6} />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mainPackages.map((pkg) => {
                const meta = SHARING_GUIDE[pkg.slug];
                const tokensCount =
                  meta?.tokens ||
                  pkg.items?.reduce((sum: number, it: any) => sum + (it.quantity || 0), 0) ||
                  0;
                return (
                  <div
                    key={pkg.id}
                    className="rounded-3xl overflow-hidden bg-oasis-card border border-oasis-purple/40 hover:border-oasis-cyan/60 transition-all shadow-2xl flex flex-col justify-between p-6 space-y-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-oasis-cyan/15 text-oasis-cyan border border-oasis-cyan/30">
                          <Coins className="w-3.5 h-3.5" /> {tokensCount} Tokens
                        </span>
                        {meta?.badge && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase bg-oasis-yellow/15 text-oasis-yellow border border-oasis-yellow/30">
                            {meta.badge}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="text-3xl font-black text-white">
                          {formatCurrency(pkg.priceMinor, pkg.currency)}
                        </div>
                        <h3 className="text-lg font-extrabold text-white mt-1">
                          {pkg.name}
                        </h3>
                      </div>

                      {meta?.sharing && (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-oasis-navy border border-slate-800 text-xs font-bold text-slate-200">
                          <Users className="w-4 h-4 text-oasis-coral" />
                          <span>{meta.sharing}</span>
                        </div>
                      )}

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {pkg.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800 space-y-3">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Loads directly onto your VIP Access Card</span>
                      </div>
                      <Link
                        href={`/book?package=${pkg.id}`}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-oasis-coral via-oasis-orange to-oasis-yellow text-oasis-navy shadow-lg hover:opacity-95 transition-opacity"
                      >
                        <Ticket className="w-4 h-4" />
                        Select {tokensCount} Tokens
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Top-Up Tokens Banner */}
            {topupPackage && (
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-oasis-card via-[#141a3f] to-oasis-card border border-oasis-cyan/40 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oasis-cyan/15 border border-oasis-cyan/35 text-oasis-cyan text-xs font-black uppercase">
                    <Zap className="w-3.5 h-3.5" /> Already Have a VIP Access Card?
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white">
                    Top-Up Tokens — {formatCurrency(topupPackage.priceMinor, topupPackage.currency)} for 30 Tokens
                  </h2>
                  <p className="text-sm text-slate-300 max-w-2xl">
                    {topupPackage.description}
                  </p>
                </div>

                <Link
                  href={`/book?package=${topupPackage.id}&returning=1`}
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-black text-sm bg-oasis-cyan text-oasis-navy shadow-lg hover:opacity-95 transition-opacity shrink-0"
                >
                  <Coins className="w-4 h-4" /> Top Up 30 Tokens Now
                </Link>
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  CreditCard,
  Crown,
  Flame,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export interface ArcadePackageItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceMinor: number;
  currency?: string;
  items?: Array<{ id: string; quantity?: number }>;
}

interface TierMeta {
  title: string;
  tagline: string;
  tokens: number;
  sharing: string;
  badge?: string;
  accent: 'cyan' | 'amber' | 'fuchsia' | 'emerald';
  perks: string[];
}

const VIP_CARD_FEE_MINOR = 500000; // ₦5,000 mandatory for new customers

const TIER_META: Record<string, TierMeta> = {
  'arcade-50-tokens': {
    title: 'Starter Spark',
    tagline: 'Solo thrill-seekers & duo dates',
    tokens: 50,
    sharing: '1–2 Persons',
    accent: 'cyan',
    perks: ['Works on all 12 arcade machines', 'Zero expiry while tokens remain'],
  },
  'arcade-100-tokens': {
    title: 'Squad Pass',
    tagline: 'Friends hangout & head-to-head battles',
    tokens: 100,
    sharing: '3–4 Persons',
    badge: 'Most Popular',
    accent: 'amber',
    perks: ['Enough for VR + Moto + Tekken heats', 'Zero expiry while tokens remain'],
  },
  'arcade-150-tokens': {
    title: 'Crew Bundle',
    tagline: 'Bigger group runs across every zone',
    tokens: 150,
    sharing: '5–6 Persons',
    accent: 'fuchsia',
    perks: ['Ideal for 6-Player Fishing & Racing', 'Carry over unused balance anytime'],
  },
  'arcade-200-tokens': {
    title: 'Party Power',
    tagline: 'Maximum action at our sharpest rate',
    tokens: 200,
    sharing: '7–8 Persons',
    badge: 'Best Value',
    accent: 'emerald',
    perks: ['Shareable across 8 players easily', 'Save balance for return visits'],
  },
  'arcade-250-tokens': {
    title: 'Mega Takeover',
    tagline: 'Birthdays, campus squads & big outings',
    tokens: 250,
    sharing: '9–10 Persons',
    accent: 'cyan',
    perks: ['Built for large multi-game sessions', 'Top up anytime for ₦15k / 30 tokens'],
  },
  'arcade-300-tokens': {
    title: 'Ultimate Crown',
    tagline: 'VIP group buyouts & celebrations',
    tokens: 300,
    sharing: '11–14 Persons',
    badge: 'VIP Mega',
    accent: 'amber',
    perks: ['Our largest shareable token vault', 'Valid any open day until zero balance'],
  },
};

const ACCENT_STYLES: Record<
  TierMeta['accent'],
  {
    border: string;
    glow: string;
    pill: string;
    btn: string;
    icon: string;
  }
> = {
  cyan: {
    border: 'from-cyan-400/60 via-sky-500/35 to-fuchsia-500/40',
    glow: 'hover:shadow-[0_24px_60px_-15px_rgba(0,240,255,0.35)]',
    pill: 'bg-cyan-400/15 text-cyan-300 border-cyan-400/35',
    btn: 'from-cyan-400 to-sky-400 text-slate-950 shadow-[0_8px_24px_-6px_rgba(34,211,238,0.6)]',
    icon: 'text-cyan-300',
  },
  amber: {
    border: 'from-amber-400/75 via-orange-500/50 to-fuchsia-500/45',
    glow: 'hover:shadow-[0_24px_60px_-15px_rgba(250,204,21,0.4)]',
    pill: 'bg-amber-400/15 text-amber-300 border-amber-400/40',
    btn: 'from-amber-300 via-orange-400 to-rose-400 text-slate-950 shadow-[0_8px_24px_-6px_rgba(251,146,60,0.65)]',
    icon: 'text-amber-300',
  },
  fuchsia: {
    border: 'from-fuchsia-400/60 via-purple-500/45 to-cyan-400/40',
    glow: 'hover:shadow-[0_24px_60px_-15px_rgba(217,70,239,0.35)]',
    pill: 'bg-fuchsia-400/15 text-fuchsia-300 border-fuchsia-400/35',
    btn: 'from-fuchsia-400 to-pink-500 text-white shadow-[0_8px_24px_-6px_rgba(217,70,239,0.55)]',
    icon: 'text-fuchsia-300',
  },
  emerald: {
    border: 'from-emerald-400/75 via-cyan-400/50 to-amber-400/40',
    glow: 'hover:shadow-[0_24px_60px_-15px_rgba(16,185,129,0.38)]',
    pill: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/40',
    btn: 'from-emerald-300 via-teal-300 to-cyan-300 text-slate-950 shadow-[0_8px_24px_-6px_rgba(52,211,153,0.6)]',
    icon: 'text-emerald-300',
  },
};

export function ArcadePricingShowcase({
  packages,
  compactHeader = false,
}: {
  packages: ArcadePackageItem[];
  compactHeader?: boolean;
}) {
  const [visitorMode, setVisitorMode] = useState<'new' | 'returning'>('new');
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const topupPackage = packages.find((p) => p.slug === 'topup-30-tokens');
  const mainPackages = packages.filter((p) => p.slug !== 'topup-30-tokens');

  const handleCarouselScroll = () => {
    const track = carouselRef.current;
    if (!track || mainPackages.length === 0) return;
    const viewportCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;
    Array.from(track.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const center = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(center - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveSlide(closestIdx);
  };

  const scrollToSlide = (targetIdx: number) => {
    const track = carouselRef.current;
    if (!track || mainPackages.length === 0) return;
    const clamped = Math.max(0, Math.min(mainPackages.length - 1, targetIdx));
    const el = track.children[clamped] as HTMLElement | undefined;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      setActiveSlide(clamped);
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Header + Interactive Visitor Type Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-oasis-yellow/10 border border-oasis-yellow/30 text-oasis-yellow text-[11px] font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Oasis Games Arcade Price List
          </span>
          {compactHeader ? (
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
              Arcade Token Packages &amp; Access Card
            </h2>
          ) : (
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Arcade Token Packages &amp; Access Card
            </h1>
          )}
          <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
            Pick a shareable Token Package loaded onto your Oasis VIP Access Card. Every
            unused token stays active anytime, any day—zero expiry.
          </p>
        </div>

        {/* Interactive Visitor Toggle */}
        <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Preview Your Exact Checkout Mode
          </span>
          <div className="inline-flex p-1.5 rounded-2xl bg-[#070b1e] border border-white/10 shadow-inner">
            <button
              type="button"
              onClick={() => setVisitorMode('new')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                visitorMode === 'new'
                  ? 'bg-gradient-to-r from-oasis-yellow to-amber-400 text-slate-950 shadow-lg'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" /> New Guest (+₦5k Card)
            </button>
            <button
              type="button"
              onClick={() => setVisitorMode('returning')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                visitorMode === 'returning'
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 shadow-lg'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" /> Returning Cardholder
            </button>
          </div>
        </div>
      </div>

      {/* Hero Cards Row: 3D Metallic VIP Card + Top-Up Pass */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Left: Metallic Black & Gold Physical VIP Card Showcase */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className={`lg:col-span-7 relative rounded-3xl p-[1.5px] transition-all ${
            visitorMode === 'new'
              ? 'bg-gradient-to-br from-amber-300 via-yellow-500/70 to-amber-600/30 shadow-[0_24px_70px_-20px_rgba(250,204,21,0.35)]'
              : 'bg-gradient-to-br from-white/20 via-amber-400/25 to-white/5'
          }`}
        >
          <div className="relative h-full rounded-[22.5px] bg-gradient-to-br from-[#0e1430] via-[#090d20] to-[#131029] p-6 sm:p-7 overflow-hidden flex flex-col sm:flex-row items-center gap-6 justify-between">
            {/* Subtle glowing aurora */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full bg-amber-400/15 blur-3xl"
            />

            {/* Mock Physical Holographic Access Card */}
            <div className="group/card relative w-full sm:w-[270px] shrink-0 aspect-[1.6/1] rounded-2xl p-4 bg-gradient-to-br from-[#17214d] via-[#0b1026] to-[#1f163b] border border-amber-300/45 shadow-[0_18px_40px_rgba(0,0,0,0.65)] flex flex-col justify-between overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover/card:translate-x-[220%] transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-amber-200/20 to-transparent -skew-x-12"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src="/logo.png"
                    alt="Oasis"
                    className="w-7 h-7 rounded-lg object-cover ring-1 ring-amber-300/50"
                  />
                  <div>
                    <div className="text-[10px] font-black tracking-widest text-amber-300 uppercase">
                      OASIS ARCADE
                    </div>
                    <div className="text-[9px] text-slate-300">ILE-IFE • VIP ACCESS</div>
                  </div>
                </div>
                <Crown className="w-5 h-5 text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.65)]" />
              </div>

              <div className="flex items-center justify-between pt-2">
                {/* Metallic Smart Chip */}
                <div className="w-9 h-7 rounded-md bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-600 p-[1px] shadow-inner">
                  <div className="w-full h-full rounded-[5px] border border-amber-900/40 grid grid-cols-2 gap-[1px] opacity-75">
                    <span className="border-r border-b border-amber-900/40" />
                    <span className="border-b border-amber-900/40" />
                    <span className="border-r border-amber-900/40" />
                    <span />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400">
                    One-Time Card
                  </div>
                  <div className="text-lg font-black text-amber-300 leading-none">
                    ₦5,000
                  </div>
                </div>
              </div>
            </div>

            {/* VIP Card Details */}
            <div className="relative z-10 flex-1 space-y-3 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/35">
                {visitorMode === 'new' ? 'Required on First Visit' : 'One-Time Purchase'}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                VIP Card / Access Card
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Every new player gets a reusable Oasis VIP Card. Your tokens are loaded
                onto this card and never expire as long as balance remains.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-semibold text-emerald-300">
                <span className="inline-flex items-center gap-1">
                  <InfinityIcon className="w-3.5 h-3.5" /> Play anytime, any day
                </span>
                <span className="inline-flex items-center gap-1 text-cyan-300">
                  <ShieldCheck className="w-3.5 h-3.5" /> Tap &amp; top-up ready
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Top-Up Pass */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className={`lg:col-span-5 relative rounded-3xl p-[1.5px] transition-all ${
            visitorMode === 'returning'
              ? 'bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 shadow-[0_24px_70px_-20px_rgba(0,240,255,0.4)]'
              : 'bg-gradient-to-br from-cyan-400/45 via-sky-500/25 to-white/10'
          }`}
        >
          <div className="relative h-full rounded-[22.5px] bg-gradient-to-br from-[#091532] via-[#0b1026] to-[#081b33] p-6 sm:p-7 overflow-hidden flex flex-col justify-between gap-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-cyan-400/15 blur-3xl"
            />

            <div className="relative z-10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase bg-cyan-400/15 text-cyan-300 border border-cyan-400/35">
                  <Zap className="w-3.5 h-3.5" /> Returning Cardholders
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-black text-amber-300">
                  <Coins className="w-4 h-4" /> +30 Tokens
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-white">Top-Up Tokens</h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Already have a VIP Card? Top up 30 Tokens anytime—no extra card fee.
                </p>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between gap-4 pt-4 border-t border-white/10">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                  30 Token Reload
                </div>
                <div className="text-3xl font-black text-cyan-300">
                  {formatCurrency(topupPackage?.priceMinor ?? 1500000, 'NGN')}
                </div>
              </div>
              <Link
                href={
                  topupPackage
                    ? `/book?package=${topupPackage.id}&returning=1`
                    : '/book?returning=1'
                }
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 shadow-[0_8px_24px_-6px_rgba(34,211,238,0.65)] hover:scale-[1.03] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>Top Up Card</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 6 Tiered Arcade Token Packages — Horizontal Swipe Carousel (< lg) & 3-Column Grid (lg+) */}
      <div className="space-y-4">
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="flex lg:grid lg:grid-cols-3 gap-4 lg:gap-6 overflow-x-auto lg:overflow-visible snap-x snap-mandatory -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 pb-2 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {mainPackages.map((pkg, idx) => {
            const meta = TIER_META[pkg.slug];
            const tokensCount =
              meta?.tokens ||
              pkg.items?.reduce((s, it) => s + (it.quantity || 0), 0) ||
              0;
            const accent = ACCENT_STYLES[meta?.accent || (idx % 2 === 0 ? 'cyan' : 'amber')];
            const perTokenNaira =
              tokensCount > 0 ? Math.round(pkg.priceMinor / 100 / tokensCount) : null;
            const checkoutTotalMinor =
              visitorMode === 'new' ? pkg.priceMinor + VIP_CARD_FEE_MINOR : pkg.priceMinor;
            const isFeatured = meta?.badge === 'Most Popular' || meta?.badge === 'Best Value';

            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -7 }}
                className={`group relative rounded-3xl p-[1.5px] bg-gradient-to-br ${accent.border} ${accent.glow} transition-all duration-300 shrink-0 w-[84%] sm:w-[62%] md:w-[46%] lg:w-auto snap-center`}
              >
              <div className="relative h-full rounded-[22.5px] p-6 bg-[#0a0f26]/95 backdrop-blur-xl overflow-hidden flex flex-col justify-between gap-6">
                {/* Light sheen sweep on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-[220%] transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent -skew-x-12"
                />

                <div className="relative z-10 space-y-5">
                  {/* Top Pill Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${accent.pill}`}
                    >
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{meta?.sharing || 'Shareable'}</span>
                    </span>

                    {meta?.badge && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          isFeatured
                            ? 'bg-gradient-to-r from-amber-300 to-orange-400 text-slate-950 shadow-md'
                            : 'bg-white/10 text-amber-300 border border-white/15'
                        }`}
                      >
                        <Flame className="w-3 h-3" /> {meta.badge}
                      </span>
                    )}
                  </div>

                  {/* Hero Token Metric */}
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                          {tokensCount}
                        </span>
                        <span className={`text-sm font-black uppercase tracking-wider ${accent.icon}`}>
                          Tokens
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-200 mt-1">
                        {meta?.title || pkg.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {meta?.tagline || pkg.description}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-2xl font-black text-white">
                        {formatCurrency(pkg.priceMinor, pkg.currency)}
                      </div>
                      {perTokenNaira && (
                        <div className="text-[11px] font-semibold text-slate-400">
                          ~₦{perTokenNaira}/token
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Concise Tier Perks */}
                  <ul className="space-y-2 pt-3 border-t border-white/10 text-xs text-slate-300">
                    {(meta?.perks || [
                      'Valid on all 12 arcade machines',
                      'Zero expiry while tokens remain',
                    ]).map((perk) => (
                      <li key={perk} className="flex items-center gap-2">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${accent.icon}`} />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Checkout Action Footer */}
                <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      {visitorMode === 'new' ? 'With ₦5k VIP Card' : 'Reload Total'}
                    </div>
                    <div className="text-lg font-black text-oasis-yellow">
                      {formatCurrency(checkoutTotalMinor, pkg.currency)}
                    </div>
                  </div>

                  <Link
                    href={
                      visitorMode === 'returning'
                        ? `/book?package=${pkg.id}&returning=1`
                        : `/book?package=${pkg.id}`
                    }
                    className={`inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl font-black text-xs bg-gradient-to-r ${accent.btn} hover:scale-[1.03] active:scale-[0.98] transition-all whitespace-nowrap`}
                  >
                    <span>Select Pack</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
        </div>

        {/* Mobile / Smaller Screen Carousel Navigation Dots & Arrows */}
        {mainPackages.length > 1 && (
          <div className="flex lg:hidden items-center justify-between gap-3 pt-1">
            <span className="text-[11px] font-semibold text-slate-400">
              Swipe packages ({activeSlide + 1} / {mainPackages.length})
            </span>

            <div className="flex items-center gap-1.5">
              {mainPackages.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`View package ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeSlide
                      ? 'w-6 bg-oasis-cyan'
                      : 'w-2 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide - 1)}
                disabled={activeSlide === 0}
                aria-label="Previous package"
                className="p-2 rounded-full bg-white/10 border border-white/15 text-white disabled:opacity-35 hover:bg-white/20 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide + 1)}
                disabled={activeSlide === mainPackages.length - 1}
                aria-label="Next package"
                className="p-2 rounded-full bg-white/10 border border-white/15 text-white disabled:opacity-35 hover:bg-white/20 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

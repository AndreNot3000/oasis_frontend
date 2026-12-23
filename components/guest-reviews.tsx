'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Quote,
  Sparkles,
  Star,
} from 'lucide-react';

export interface GuestReview {
  name: string;
  initials: string;
  role: string;
  highlight: string;
  quote: string;
  rating: number;
  gradient: string;
}

const AUTOPLAY_MS = 5500;

const DEFAULT_REVIEWS: GuestReview[] = [
  {
    name: 'Adaeze M.',
    initials: 'AM',
    role: 'Weekend Squad Visitor',
    highlight: '100 Tokens · Squad Pass',
    quote:
      'We loaded the 100 Tokens Squad Pass onto our VIP Access Card and played 9D VR, Twins Moto, and Tekken 6 all afternoon. Best part is our leftover tokens stayed on the card for our next visit!',
    rating: 5,
    gradient: 'from-cyan-400 to-sky-500',
  },
  {
    name: 'Seyi B.',
    initials: 'SB',
    role: 'Group Outing Host',
    highlight: '300 Tokens · Ultimate Crown',
    quote:
      'Came with a group of 12 and picked up the 300 Tokens package. 6 Players Fishing, City Race Twins, and Basketball Machine kept everyone competing the entire evening.',
    rating: 5,
    gradient: 'from-amber-400 to-orange-500',
  },
  {
    name: 'Chisom N.',
    initials: 'CN',
    role: 'Birthday Hangout',
    highlight: 'VIP Card + Arcade Games',
    quote:
      'The kids could not get enough of Transformer, Speed Moto Small, and Cotton Candy, while the Tide House claw machines were an instant hit. Super lively vibe at Lagere!',
    rating: 5,
    gradient: 'from-fuchsia-400 to-pink-500',
  },
  {
    name: 'Tunde A.',
    initials: 'TA',
    role: 'Returning Cardholder',
    highlight: 'Top-Up · 30 Tokens',
    quote:
      'Having the VIP Access Card makes every drop-in effortless. Whenever my balance runs low, I grab the ₦15,000 Top-Up online and jump straight onto 360 VR and Star Air Hockey.',
    rating: 5,
    gradient: 'from-emerald-400 to-teal-500',
  },
  {
    name: 'Ngozi O.',
    initials: 'NO',
    role: 'Family Weekend Visit',
    highlight: 'Zero-Expiry Access Card',
    quote:
      'No fumbling with loose coins or single-game tickets—everything runs off one sleek card, and any unused tokens wait safely on it anytime we come back.',
    rating: 5,
    gradient: 'from-violet-400 to-indigo-500',
  },
];

function Stars({
  count,
  className = 'w-4 h-4',
}: {
  count: number;
  className?: string;
}) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${className} ${
            i < count
              ? 'fill-oasis-yellow text-oasis-yellow'
              : 'fill-transparent text-white/20'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function GuestReviews({
  reviews = DEFAULT_REVIEWS,
}: {
  reviews?: GuestReview[];
}) {
  const count = reviews.length;
  const [active, setActive] = useState(0);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (count === 0) return;
      const target = ((index % count) + count) % count;
      setActive(target);
      setTick((t) => t + 1);
    },
    [count],
  );

  const next = useCallback(() => {
    if (count === 0) return;
    setActive((c) => (c + 1) % count);
    setTick((t) => t + 1);
  }, [count]);

  const prev = useCallback(() => {
    if (count === 0) return;
    setActive((c) => (c - 1 + count) % count);
    setTick((t) => t + 1);
  }, [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const id = window.setTimeout(next, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [tick, count, paused, next]);

  const current = reviews[active] || DEFAULT_REVIEWS[0];

  return (
    <section
      aria-labelledby="guest-reviews-heading"
      className="py-14 sm:py-20 px-4 sm:px-6 bg-white/[0.02] border-y border-white/[0.07] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        {/* Top Header + Rating Pill */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-oasis-cyan/10 border border-oasis-cyan/30 text-oasis-cyan text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Visitor Stories
            </span>
            <h2
              id="guest-reviews-heading"
              className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.08]"
            >
              Loved by guests who came to play.
            </h2>
            <p className="text-xs sm:text-base text-slate-300 leading-relaxed max-w-xl">
              From 9D VR thrills to 6-Player Fishing battles—see why squads, couples, and
              families in Ile-Ife love playing with the Oasis VIP Access Card.
            </p>
          </div>

          <div className="inline-flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-[#0b1026]/90 border border-white/10 shadow-xl self-start lg:self-auto shrink-0">
            <div className="text-3xl font-black text-white leading-none">5.0</div>
            <div className="space-y-1">
              <Stars count={5} className="w-4 h-4" />
              <div className="text-[11px] font-semibold text-slate-400">
                Verified Oasis Arcade Feedback
              </div>
            </div>
          </div>
        </header>

        {/* Responsive Main Layout */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch"
        >
          {/* Active Review Spotlight Card */}
          <div className="lg:col-span-8 relative rounded-3xl p-[1.5px] bg-gradient-to-br from-cyan-400/50 via-fuchsia-500/35 to-amber-400/45 shadow-[0_24px_60px_-20px_rgba(0,240,255,0.22)]">
            <div className="relative h-full rounded-[22.5px] bg-[#0a0f26]/95 backdrop-blur-xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 overflow-hidden">
              {/* Ambient Corner Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-cyan-500/12 blur-3xl"
              />

              <AnimatePresence mode="wait">
                <motion.article
                  key={current.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 flex-1 flex flex-col justify-between gap-7"
                >
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-white/[0.06] text-oasis-cyan border border-white/10">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{current.highlight}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <Stars count={current.rating} className="w-3.5 h-3.5" />
                      <span className="text-xs font-black text-white">
                        {current.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* Quote */}
                  <div className="space-y-4">
                    <Quote
                      className="w-8 h-8 sm:w-10 sm:h-10 text-oasis-cyan/60"
                      aria-hidden="true"
                    />
                    <blockquote className="text-base sm:text-xl lg:text-2xl font-medium text-white/95 leading-relaxed">
                      &ldquo;{current.quote}&rdquo;
                    </blockquote>
                  </div>

                  {/* Reviewer Footer (Monogram Crest, No Stock Photos) */}
                  <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        aria-hidden="true"
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${current.gradient} flex items-center justify-center font-black text-sm sm:text-base text-slate-950 shadow-lg shrink-0`}
                      >
                        {current.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-white truncate">
                          {current.name}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {current.role}
                        </div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-[11px] font-mono text-slate-400 mr-1">
                        {String(active + 1).padStart(2, '0')} /{' '}
                        {String(count).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={prev}
                        aria-label="Previous review"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/[0.07] border border-white/15 text-white hover:bg-oasis-cyan hover:text-slate-950 hover:border-oasis-cyan transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={next}
                        aria-label="Next review"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/[0.07] border border-white/15 text-white hover:bg-oasis-cyan hover:text-slate-950 hover:border-oasis-cyan transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>

              {/* Progress Bar */}
              <div
                aria-hidden="true"
                className="relative z-10 w-full h-[2px] rounded-full bg-white/10 overflow-hidden"
              >
                {!paused && (
                  <motion.div
                    key={`progress-${tick}-${active}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full w-full bg-gradient-to-r from-oasis-cyan to-oasis-yellow"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right Selector Queue (Desktop) / Compact Horizontal Dots (Mobile & Tablet) */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-3">
            {/* Desktop List */}
            <div className="hidden lg:flex flex-col gap-2.5 flex-1 justify-between">
              {reviews.map((rev, idx) => {
                const isSelected = idx === active;
                return (
                  <button
                    key={rev.name}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'bg-white/[0.09] border-oasis-cyan/60 shadow-[0_10px_30px_-14px_rgba(0,240,255,0.45)]'
                        : 'bg-[#0b1026]/65 border-white/10 hover:bg-white/[0.05] hover:border-white/20 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${rev.gradient} flex items-center justify-center font-black text-xs text-slate-950 shrink-0`}
                    >
                      {rev.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white truncate">
                          {rev.name}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-oasis-yellow shrink-0">
                          <Star className="w-3 h-3 fill-oasis-yellow text-oasis-yellow" />
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {rev.highlight}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile / Tablet Compact Pill Switcher */}
            <div className="flex lg:hidden items-center justify-center gap-2 py-1">
              {reviews.map((r, i) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show review ${i + 1} of ${count}: ${r.name}`}
                  aria-current={i === active ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === active ? 'w-7 bg-oasis-cyan' : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <Link
              href="/attractions"
              className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-oasis-cyan to-sky-400 text-slate-950 text-xs sm:text-sm font-black shadow-lg hover:scale-[1.02] transition-all w-full sm:w-auto"
            >
              <span>Explore 12 Arcade Games</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/book"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-full border border-white/20 text-white text-xs sm:text-sm font-bold hover:bg-white/10 transition-colors w-full sm:w-auto"
            >
              Get VIP Card &amp; Tokens
            </Link>
          </div>

          <p className="text-xs text-slate-400 text-center sm:text-right">
            Plot 8, Lagere, Ile-Ife • Tokens valid anytime, any day
          </p>
        </footer>
      </div>
    </section>
  );
}

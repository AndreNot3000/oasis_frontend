'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { MAINTENANCE_MODE } from '@/lib/maintenance';

interface ChatActionLink {
  label: string;
  href: string;
  external?: boolean;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actions?: ChatActionLink[];
}

const STARTER_PROMPTS = [
  'What are your ticket prices?',
  'Opening hours & directions?',
  'Any available ride slots today?',
  'Birthday & group packages?',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hi! Welcome to **Oasis Amusement Park** (Plot 8, Lagere, Ile-Ife). Ask me about live ticket prices, available ride slots, bundles, hours, or QR pass lookup!',
  actions: [
    { label: 'Explore Attractions', href: '/attractions' },
    { label: 'Book Passes', href: '/book' },
  ],
};

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineIdx} className="h-1.5" />;
    }
    const isBullet = /^[-•*]\s+/.test(trimmed);
    const cleanLine = isBullet ? trimmed.replace(/^[-•*]\s+/, '') : line;
    const segments = cleanLine.split(/(\*\*[^*]+\*\*)/g);

    const rendered = segments.map((seg, segIdx) => {
      if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
        return (
          <strong key={segIdx} className="font-bold text-white">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
    });

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 pl-0.5">
          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-oasis-cyan flex-shrink-0" />
          <span className="flex-1">{rendered}</span>
        </div>
      );
    }

    return <p key={lineIdx}>{rendered}</p>;
  });
}

export function OasisChatbot() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 180);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Never show the public guest concierge inside the restricted admin console or maintenance screen.
  if (
    MAINTENANCE_MODE ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/maintenance')
  ) {
    return null;
  }

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await apiClient<{
        reply: string;
        actions?: ChatActionLink[];
      }>('/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: historyPayload }),
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        actions: res.actions || [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content:
            err?.message ||
            'Sorry, I had trouble connecting just now. You can book directly or reach us on WhatsApp (08034551546).',
          actions: [
            { label: 'Book Passes', href: '/book' },
            {
              label: 'WhatsApp Support',
              href: 'https://wa.me/2348034551546',
              external: true,
            },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 print:hidden">
      <AnimatePresence>
        {open && (
          <motion.section
            key="oasis-chat-drawer"
            aria-label="Oasis AI Concierge"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] h-[540px] max-h-[78vh] rounded-3xl bg-[#070B1E]/95 backdrop-blur-2xl border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden"
          >
            {/* Ambient Top Glow */}
            <div className="relative px-4 py-3.5 bg-gradient-to-r from-[#7C3AED]/25 via-[#FF2A85]/15 to-[#00F0FF]/20 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.png"
                    alt="Oasis AI"
                    className="h-9 w-9 rounded-full object-contain border border-white/20 shadow"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070B1E]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-sm text-white truncate">
                      Oasis AI Concierge
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-oasis-cyan flex-shrink-0" />
                  </div>
                  <p className="text-[11px] text-emerald-300/90 font-medium truncate">
                    Live park prices, slots &amp; help
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([INITIAL_MESSAGE])}
                  title="Reset conversation"
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 scroll-smooth"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed space-y-1.5 ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white rounded-br-md shadow-lg shadow-fuchsia-500/20'
                        : 'bg-white/[0.06] border border-white/10 text-slate-200 rounded-bl-md'
                    }`}
                  >
                    {msg.role === 'assistant'
                      ? renderFormattedText(msg.content)
                      : msg.content}
                  </div>

                  {msg.role === 'assistant' &&
                    msg.actions &&
                    msg.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                        {msg.actions.map((act) =>
                          act.external ? (
                            <a
                              key={act.label}
                              href={act.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                            >
                              {act.label}
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                          ) : (
                            <Link
                              key={act.label}
                              href={act.href}
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-oasis-cyan/10 border border-oasis-cyan/30 text-oasis-cyan hover:bg-oasis-cyan/20 transition-colors"
                            >
                              {act.label}
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          ),
                        )}
                      </div>
                    )}
                </div>
              ))}

              {/* Starter Quick Chips */}
              {messages.length === 1 && !loading && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="text-left px-3 py-1.5 rounded-full text-[11px] font-semibold bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-200 hover:text-oasis-cyan transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex items-start">
                  <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white/[0.06] border border-white/10 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-oasis-cyan animate-bounce [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 rounded-full bg-fuchsia-400 animate-bounce [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 rounded-full bg-amber-300 animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-white/10 bg-[#050817]/90 flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about prices, rides, hours, or slots..."
                className="flex-1 px-3.5 py-2.5 rounded-2xl bg-white/[0.06] border border-white/10 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-oasis-cyan/60"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="h-10 w-10 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#EC4899] to-[#00F0FF] text-white flex items-center justify-center shadow-lg disabled:opacity-40 hover:scale-105 transition-transform flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Oasis AI Assistant' : 'Open Oasis AI Assistant'}
        className="group relative inline-flex items-center gap-2.5 rounded-full p-[2px] bg-gradient-to-r from-[#7C3AED] via-[#FF2A85] to-[#00F0FF] shadow-[0_0_30px_rgba(124,58,237,0.5)] hover:shadow-[0_0_40px_rgba(0,240,255,0.6)] hover:scale-105 transition-all"
      >
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#070B1E]/95 text-white">
          <div className="relative">
            {open ? (
              <X className="w-5 h-5 text-oasis-cyan" />
            ) : (
              <MessageSquareText className="w-5 h-5 text-oasis-cyan" />
            )}
            {!open && (
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </div>
          <span className="text-xs font-extrabold tracking-wide whitespace-nowrap">
            {open ? 'Close Chat' : 'Ask Oasis AI'}
          </span>
        </div>
      </button>
    </div>
  );
}

import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone, Wrench } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Under Maintenance — Oasis Amusement Park',
  description:
    'Oasis Amusement Park website is temporarily inactive for scheduled maintenance. We will be back online shortly.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function MaintenancePage() {
  return (
    <main className="relative min-h-[100svh] w-full bg-[#050816] text-white flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Ambient Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 20% 18%, rgba(124, 58, 237, 0.25), transparent 48%), radial-gradient(circle at 82% 82%, rgba(6, 182, 212, 0.2), transparent 50%), linear-gradient(165deg, #070a1c 0%, #050816 55%, #03040c 100%)',
        }}
      />

      {/* Subtle Background Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          WebkitMaskImage:
            'radial-gradient(circle at center, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 78%)',
          maskImage:
            'radial-gradient(circle at center, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 78%)',
        }}
      />

      <div className="relative z-10 w-full max-w-xl">
        <div
          aria-hidden="true"
          className="absolute -inset-[1px] rounded-[29px] bg-gradient-to-br from-oasis-purple/50 via-white/10 to-oasis-cyan/45 pointer-events-none"
        />

        <div className="relative rounded-[28px] bg-[#0a1022]/90 backdrop-blur-2xl border border-white/10 p-6 sm:p-10 shadow-[0_28px_90px_rgba(0,0,0,0.8)] text-center space-y-6">
          {/* Logo & Brand */}
          <div className="flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Oasis Amusement Park Logo"
              className="h-16 w-16 rounded-full object-contain ring-2 ring-white/15 shadow-[0_0_28px_rgba(0,240,255,0.25)]"
            />
            <div className="text-xs font-black tracking-[0.2em] uppercase text-slate-300">
              Oasis Amusement Park
            </div>
          </div>

          {/* Maintenance Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs font-bold">
            <Wrench className="w-3.5 h-3.5 text-amber-300" />
            <span>Scheduled Maintenance</span>
          </div>

          {/* Headline & Copy */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              We&apos;re Temporarily{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-oasis-cyan via-purple-300 to-oasis-coral">
                Under Maintenance
              </span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
              Our website and online booking portal are currently inactive while we complete important updates. We&apos;ll be back online shortly!
            </p>
          </div>

          {/* Direct Park Contact & Hours Card */}
          <div className="rounded-2xl bg-[#070b18]/90 border border-white/10 p-4 sm:p-5 text-left space-y-3 text-xs text-slate-300">
            <div className="text-[11px] font-bold uppercase tracking-wider text-oasis-cyan">
              Need Immediate Assistance?
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="tel:08034551546"
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Call / WhatsApp</div>
                  <div className="font-bold text-white">08034551546</div>
                </div>
              </a>

              <a
                href="mailto:bookings@oasisamusementhub.com"
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-colors min-w-0"
              >
                <Mail className="w-4 h-4 text-oasis-cyan flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400 uppercase">Email Us</div>
                  <div className="font-bold text-white truncate">
                    bookings@oasisamusementhub.com
                  </div>
                </div>
              </a>
            </div>

            <div className="pt-2 border-t border-white/[0.08] space-y-1.5 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-oasis-coral flex-shrink-0" />
                <span>Plot 8, Lagere, Ile-Ife, Osun State</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-oasis-yellow flex-shrink-0" />
                <span>
                  Mon–Thu 11:00–20:00 • Fri 10:00–22:00 • Sat 09:00–22:00 • Sun 10:00–21:00
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Thank you for your patience — Oasis Amusement Park team
          </p>
        </div>
      </div>
    </main>
  );
}

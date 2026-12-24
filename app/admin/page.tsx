'use client';

import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  QrCode,
  CreditCard,
  Sliders,
  BarChart3,
  LogOut,
  RefreshCw,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
  Mail,
  Wallet,
  Users,
  Ticket,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { ScannerCheckInTab } from '@/components/admin/scanner-checkin-tab';
import { BookingsPaymentsTab } from '@/components/admin/bookings-payments-tab';
import { CatalogOpsTab } from '@/components/admin/catalog-ops-tab';
import { CustomersReportsTab } from '@/components/admin/customers-reports-tab';
import {
  formatPaymentChannel,
  formatShortDateTime,
  getStatusBadgeClass,
} from '@/components/admin/admin-shared';
import { AdminDashboardSkeleton } from '@/components/oasis-skeleton';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';

type AdminTab =
  | 'overview'
  | 'scanner'
  | 'bookings'
  | 'catalog'
  | 'reports';

export default function AdminDashboardPage() {
  const [staffUser, setStaffUser] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [dashboard, setDashboard] = useState<any | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async (silent = false) => {
    try {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const me = await apiClient<any>('/auth/me');
      if (me?.role !== 'ADMIN' && me?.role !== 'STAFF') {
        setStaffUser(null);
        setError('Access denied: ADMIN or STAFF role required.');
        return;
      }
      setStaffUser(me);
      const data = await apiClient<any>('/admin/dashboard');
      setDashboard(data);
      setLastSyncedAt(new Date());
      setError(null);
    } catch {
      if (!silent) {
        setStaffUser(null);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard(false);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setSubmitting(true);
      const res = await apiClient<any>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res?.user?.role !== 'ADMIN' && res?.user?.role !== 'STAFF') {
        throw new Error('This account does not have ADMIN or STAFF permissions.');
      }
      if (res?.accessToken && typeof window !== 'undefined') {
        window.localStorage.setItem('oasis_access_token', res.accessToken);
      }
      await loadDashboard(false);
    } catch (err: any) {
      setError(err.message || 'Invalid administrator credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiClient('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('oasis_access_token');
    }
    setStaffUser(null);
    setDashboard(null);
  };

  const kpis = dashboard?.kpis;
  const attentionCount =
    (kpis?.pendingPaymentsCount || 0) + (kpis?.requiresReviewPaymentsCount || 0);

  return (
    <div className="relative flex flex-col min-h-[100svh] bg-[#050816] overflow-x-hidden">
      {/* Subtle Ambient Background Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 12% 10%, rgba(124, 58, 237, 0.14), transparent 40%), radial-gradient(circle at 88% 15%, rgba(6, 182, 212, 0.12), transparent 42%)',
        }}
      />

      {/* Restricted Staff Sticky Top Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#050816]/85 border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Oasis Amusement Park Logo"
              className="h-9 w-9 rounded-full object-contain flex-shrink-0 ring-1 ring-white/15"
            />
            <div className="min-w-0">
              <div className="font-black text-white text-xs sm:text-sm tracking-wide truncate">
                OASIS OPERATIONS CONSOLE
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-oasis-cyan truncate">
                Restricted Admin &amp; Staff Portal
              </div>
            </div>
          </div>

          {staffUser && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] font-medium text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="max-w-[180px] truncate">{staffUser.email}</span>
                <span className="px-1.5 py-0.5 rounded bg-oasis-cyan/15 text-oasis-cyan font-black text-[10px]">
                  {staffUser.role}
                </span>
              </span>

              <button
                type="button"
                onClick={() => loadDashboard(true)}
                disabled={refreshing}
                aria-label="Refresh metrics"
                title="Refresh metrics"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 transition-colors disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-oasis-cyan ${
                    refreshing ? 'animate-spin' : ''
                  }`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold bg-white/[0.05] hover:bg-rose-500/20 text-slate-200 hover:text-rose-200 border border-white/10 hover:border-rose-500/40 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8">
        {loading ? (
          <AdminDashboardSkeleton />
        ) : !staffUser ? (
          <div className="min-h-[calc(100svh-8rem)] flex items-center justify-center py-4">
            <div className="relative w-full max-w-md">
              <div
                aria-hidden="true"
                className="absolute -inset-[1px] rounded-[25px] bg-gradient-to-br from-oasis-purple/50 via-white/10 to-oasis-cyan/40 pointer-events-none"
              />
              <div className="relative p-6 sm:p-8 rounded-[24px] bg-[#0a1022]/90 backdrop-blur-2xl border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.75)] space-y-5">
                <div className="text-center space-y-2">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-oasis-purple/25 to-oasis-cyan/20 border border-white/15 flex items-center justify-center text-oasis-cyan mx-auto">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Oasis Staff &amp; Admin Operations
                  </h1>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Sign in with an authorized Administrator or Venue Staff account
                    to manage bookings, QR turnstiles, capacity, and finances.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-bold text-slate-300 mb-1.5"
                    >
                      Administrator Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@oasisamusementhub.com"
                        className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-oasis-cyan/70 focus:ring-2 focus:ring-oasis-cyan/20 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-bold text-slate-300 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter staff password"
                        className="w-full h-11 pl-10 pr-11 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-oasis-cyan/70 focus:ring-2 focus:ring-oasis-cyan/20 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-oasis-cyan transition-colors p-1"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 rounded-xl font-black text-sm bg-gradient-to-r from-oasis-purple via-oasis-coral to-oasis-orange text-white shadow-lg shadow-oasis-purple/25 hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Authenticating...
                      </>
                    ) : (
                      'Sign In to Operations Console'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Compact Console Intro + Quick Shortcuts */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-oasis-cyan">
                  <span>Centralized Park Operations</span>
                  {lastSyncedAt && (
                    <span className="text-slate-500 font-normal normal-case">
                      • Synced {lastSyncedAt.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Oasis Management Dashboard
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('scanner')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-oasis-purple to-oasis-cyan text-white shadow-md shadow-oasis-purple/25 hover:brightness-110 transition-all"
                >
                  <QrCode className="w-3.5 h-3.5" /> Open Gate Scanner
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 transition-colors"
                >
                  <CreditCard className="w-3.5 h-3.5 text-oasis-yellow" /> Manage Bookings
                  {attentionCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {attentionCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Navigation Pill Bar */}
            <nav
              aria-label="Admin dashboard sections"
              className="flex items-center gap-1.5 overflow-x-auto p-1.5 rounded-2xl bg-[#0a1022]/90 border border-white/10 no-scrollbar"
            >
              {[
                {
                  id: 'overview' as AdminTab,
                  label: 'Overview',
                  icon: LayoutDashboard,
                },
                {
                  id: 'scanner' as AdminTab,
                  label: 'QR Scanner',
                  icon: QrCode,
                },
                {
                  id: 'bookings' as AdminTab,
                  label: 'Bookings & Payments',
                  icon: CreditCard,
                  badge: attentionCount > 0 ? attentionCount : undefined,
                },
                {
                  id: 'catalog' as AdminTab,
                  label: 'Attractions & Pricing',
                  icon: Sliders,
                },
                {
                  id: 'reports' as AdminTab,
                  label: 'Customers & Reports',
                  icon: BarChart3,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all ${
                      active
                        ? 'bg-gradient-to-r from-oasis-purple to-indigo-600 text-white shadow-lg shadow-oasis-purple/30'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span>{t.label}</span>
                    {t.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Full KPI Grid on Overview; Compact Operations Pulse Bar on sub-tabs */}
            {kpis && activeTab === 'overview' && (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-3.5">
                <div className="p-4 rounded-2xl bg-[#0c1328]/90 border border-emerald-500/25 hover:border-emerald-400/45 transition-colors space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Total Revenue
                    </span>
                    <Wallet className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-black text-emerald-400 tabular-nums truncate">
                    {formatCurrency(kpis.totalRevenueMinor, kpis.currency)}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Today:{' '}
                    <span className="text-slate-200 font-semibold">
                      {formatCurrency(kpis.todayRevenueMinor, kpis.currency)}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#0c1328]/90 border border-oasis-cyan/25 hover:border-oasis-cyan/45 transition-colors space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Visitors Ticketed
                    </span>
                    <Users className="w-4 h-4 text-oasis-cyan flex-shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-black text-white tabular-nums">
                    {kpis.totalVisitorsTicketed}
                  </div>
                  <div className="text-[11px] text-oasis-cyan truncate">
                    Checked in: {kpis.totalVisitorsCheckedIn} (Today: {kpis.todayVisitorsCheckedIn})
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className="text-left p-4 rounded-2xl bg-[#0c1328]/90 border border-white/10 hover:border-oasis-purple/50 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Total Bookings
                    </span>
                    <Ticket className="w-4 h-4 text-purple-400 flex-shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-black text-white tabular-nums">
                    {kpis.totalBookings}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Online: {kpis.onlineBookings} • Walk-In: {kpis.walkInBookings}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className="text-left p-4 rounded-2xl bg-[#0c1328]/90 border border-oasis-yellow/25 hover:border-oasis-yellow/50 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Confirmed Orders
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-oasis-yellow flex-shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-black text-oasis-yellow tabular-nums">
                    {kpis.confirmedBookingsCount}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Pending holds: {kpis.pendingPaymentsCount}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="text-left p-4 rounded-2xl bg-[#0c1328]/90 border border-white/10 hover:border-oasis-cyan/50 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Attractions
                    </span>
                    <Sparkles className="w-4 h-4 text-oasis-cyan flex-shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-black text-oasis-cyan tabular-nums">
                    {kpis.activeAttractionsCount} / {kpis.totalAttractionsCount}
                  </div>
                  <div className="text-[11px] text-emerald-400 truncate">
                    Tap to manage catalog
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className={`text-left p-4 rounded-2xl bg-[#0c1328]/90 border transition-colors space-y-2 ${
                    kpis.requiresReviewPaymentsCount > 0
                      ? 'border-rose-500/50 bg-rose-500/[0.06]'
                      : 'border-white/10 hover:border-rose-400/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Exceptions
                    </span>
                    <AlertTriangle
                      className={`w-4 h-4 flex-shrink-0 ${
                        kpis.requiresReviewPaymentsCount > 0
                          ? 'text-rose-400'
                          : 'text-slate-500'
                      }`}
                    />
                  </div>
                  <div
                    className={`text-lg sm:text-xl font-black tabular-nums ${
                      kpis.requiresReviewPaymentsCount > 0
                        ? 'text-rose-400'
                        : 'text-slate-200'
                    }`}
                  >
                    {kpis.requiresReviewPaymentsCount}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Review queue
                  </div>
                </button>
              </div>
            )}

            {kpis && activeTab !== 'overview' && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#0a1022]/90 border border-white/10 text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300">
                  <span>
                    Today:{' '}
                    <strong className="text-emerald-400 tabular-nums">
                      {formatCurrency(kpis.todayRevenueMinor, kpis.currency)}
                    </strong>
                  </span>
                  <span>
                    Checked In Today:{' '}
                    <strong className="text-oasis-cyan tabular-nums">
                      {kpis.todayVisitorsCheckedIn}
                    </strong>
                  </span>
                  <span>
                    Pending Holds:{' '}
                    <strong className="text-amber-300 tabular-nums">
                      {kpis.pendingPaymentsCount}
                    </strong>
                  </span>
                  {kpis.requiresReviewPaymentsCount > 0 && (
                    <span className="text-rose-300 font-bold">
                      • {kpis.requiresReviewPaymentsCount} Payment Review Needed
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="text-[11px] font-bold text-oasis-cyan hover:underline whitespace-nowrap"
                >
                  View Full Metrics →
                </button>
              </div>
            )}

            {/* Active Tab Content */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Bookings Card */}
                <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-white">
                        Recent Bookings
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        Latest customer orders across online checkout
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] text-xs font-bold text-oasis-cyan border border-white/10 whitespace-nowrap transition-colors"
                    >
                      Manage All <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {(dashboard?.recentBookings || []).length === 0 ? (
                      <div className="p-8 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-xs text-slate-400">
                        No bookings yet. New customer bookings will appear here in real time.
                      </div>
                    ) : (
                      (dashboard?.recentBookings || []).map((b: any) => (
                        <div
                          key={b.id}
                          className="p-3.5 rounded-xl bg-[#070b18] border border-white/[0.07] hover:border-white/15 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-bold text-oasis-yellow">
                                {b.reference}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${getStatusBadgeClass(
                                  b.status,
                                )}`}
                              >
                                {b.status}
                              </span>
                            </div>
                            <div className="text-slate-400 truncate">
                              {b.customer?.guestEmail ||
                                b.customer?.user?.email ||
                                'Guest'}{' '}
                              • {(b.items || []).length} item(s) •{' '}
                              {formatShortDateTime(b.createdAt)}
                            </div>
                          </div>
                          <div className="sm:text-right flex sm:block items-center justify-between flex-shrink-0">
                            <div className="font-black text-white text-sm tabular-nums whitespace-nowrap">
                              {formatCurrency(b.totalAmountMinor, b.currency)}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Recent Transactions Card */}
                <div className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-white">
                        Recent Transactions
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        Gateway payments &amp; offline reconciliations
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] text-xs font-bold text-oasis-cyan border border-white/10 whitespace-nowrap transition-colors"
                    >
                      Reconcile <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {(dashboard?.recentPayments || []).length === 0 ? (
                      <div className="p-8 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-xs text-slate-400">
                        No payment transactions recorded yet.
                      </div>
                    ) : (
                      (dashboard?.recentPayments || []).map((p: any) => (
                        <div
                          key={p.id}
                          className="p-3.5 rounded-xl bg-[#070b18] border border-white/[0.07] hover:border-white/15 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-oasis-cyan font-bold truncate max-w-[190px] sm:max-w-none">
                                {p.providerReference}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${getStatusBadgeClass(
                                  p.status,
                                )}`}
                              >
                                {p.status}
                              </span>
                            </div>
                            <div className="text-slate-400 truncate">
                              Ref: {p.booking?.reference || '—'} •{' '}
                              {formatPaymentChannel(p.channel)} •{' '}
                              {formatShortDateTime(p.createdAt)}
                            </div>
                          </div>
                          <div className="sm:text-right flex-shrink-0">
                            <div className="font-black text-white text-sm tabular-nums whitespace-nowrap">
                              {formatCurrency(p.amountMinor, p.currency)}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'scanner' && <ScannerCheckInTab />}

            {activeTab === 'bookings' && <BookingsPaymentsTab />}

            {activeTab === 'catalog' && <CatalogOpsTab />}

            {activeTab === 'reports' && <CustomersReportsTab />}
          </div>
        )}
      </main>
    </div>
  );
}

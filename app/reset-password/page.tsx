'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = (searchParams.get('token') || '').trim();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError('Missing password reset token. Please request a new reset link.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiClient<{ message?: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setSuccessMsg(
        res?.message ||
          'Your password has been reset. You can now sign in with your new password.',
      );
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(
        err?.message ||
          'This reset link is invalid or expired. Please request a new one.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative w-full min-h-[100svh] flex items-center justify-center p-4 sm:p-6 bg-[#05030d]">
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(88, 28, 135, 0.45), transparent 52%), radial-gradient(circle at 82% 80%, rgba(29, 78, 216, 0.35), transparent 55%), linear-gradient(160deg, #070312 0%, #050816 55%, #020308 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[430px] rounded-[24px] bg-[#090714]/90 backdrop-blur-2xl border border-white/10 p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
        <div className="text-center space-y-2 mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Oasis Amusement Park Logo"
            className="h-12 w-12 mx-auto rounded-full object-contain"
          />
          <h1 className="text-2xl font-black text-white">Reset Password</h1>
          <p className="text-xs text-slate-400">
            Choose a new password for your Oasis Amusement Park account.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
            <Link
              href="/account"
              className="w-full h-12 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:brightness-110 flex items-center justify-center transition-all"
            >
              Sign in to Oasis Account
            </Link>
          </div>
        ) : !token ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs">
              This password reset link is incomplete or missing its token. Request a fresh link from the sign-in page.
            </div>
            <Link
              href="/account"
              className="w-full h-11 rounded-xl font-semibold text-xs text-white bg-white/10 hover:bg-white/15 flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="relative group">
              <label htmlFor="reset-new-password" className="sr-only">
                New Password
              </label>
              <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reset-new-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
                className="w-full h-12 pl-10 pr-11 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-white/40 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="relative group">
              <label htmlFor="reset-confirm-password" className="sr-only">
                Confirm New Password
              </label>
              <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reset-confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full h-12 pl-10 pr-4 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/30"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 mt-1 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:brightness-110 flex items-center justify-center gap-2 disabled:opacity-75"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Updating password...</span>
                </>
              ) : (
                <span>Update Password</span>
              )}
            </button>
          </form>
        )}

        <div className="mt-5 text-center">
          <Link
            href="/account"
            className="text-xs text-white/60 hover:text-purple-300 transition-colors"
          >
            Back to Oasis Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100svh] bg-[#05030d] flex items-center justify-center text-white text-sm">
          Loading...
        </div>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}

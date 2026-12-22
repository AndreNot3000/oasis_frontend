'use client';

import React, { useEffect, useState } from 'react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PackageGridSkeleton } from '@/components/oasis-skeleton';
import { ArcadePricingShowcase } from '@/components/arcade-pricing-showcase';
import { apiClient } from '@/lib/api-client';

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

  return (
    <div className="flex flex-col min-h-screen bg-oasis-navy">
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        {error && (
          <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/40 text-red-200 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <PackageGridSkeleton count={6} />
        ) : (
          <ArcadePricingShowcase packages={packages} />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

'use client';

import {
  CalendarDaysIcon,
  GaugeIcon,
  KeyRoundIcon,
  ScrollTextIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { AuthDebugCard } from '../../components/overview/auth-debug-card';
import { StatCard } from '../../components/overview/stat-card';
import { mockOverviewStats } from '../../lib/mock-data';

export default function OverviewPage() {
  // Genuine loading UI (no network) — the mock stats are known synchronously, but the
  // dashboard's real Overview page (Phase 8, once /query is wired up) will have an actual
  // fetch here, so the skeleton state is built and demoed now rather than bolted on later.
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">
          A snapshot of this workspace&apos;s ingestion and API key activity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={KeyRoundIcon}
          label="Active API keys"
          value={mockOverviewStats.activeApiKeys.toString()}
          loading={loading}
        />
        <StatCard
          icon={ScrollTextIcon}
          label="Logs today"
          value={mockOverviewStats.logsToday.toLocaleString()}
          loading={loading}
        />
        <StatCard
          icon={CalendarDaysIcon}
          label="Logs this month"
          value={mockOverviewStats.logsThisMonth.toLocaleString()}
          loading={loading}
        />
        <StatCard
          icon={GaugeIcon}
          label="Quota used"
          value={`${mockOverviewStats.quotaUsedPercent}%`}
          loading={loading}
        />
      </div>

      <AuthDebugCard />
    </div>
  );
}

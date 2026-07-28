'use client';

import { useMemo, useState } from 'react';

import { LogFiltersBar } from '../../../components/logs/log-filters';
import { LogsTable } from '../../../components/logs/logs-table';
import {
  defaultLogFilters,
  filterLogs,
  type LogFiltersState,
} from '../../../lib/log-filters';
import { initialMockLogs } from '../../../lib/mock-data';

export default function LogsPage() {
  const [filters, setFilters] = useState<LogFiltersState>(defaultLogFilters);
  const filteredLogs = useMemo(
    () => filterLogs(initialMockLogs, filters),
    [filters],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Logs</h1>
        <p className="text-sm text-muted-foreground">
          Filtering runs against this workspace&apos;s mock log stream only —
          real ingestion and search land in Phases 7–8.
        </p>
      </div>

      <LogFiltersBar filters={filters} onChange={setFilters} />

      <LogsTable
        logs={filteredLogs}
        onClearFilters={() => setFilters(defaultLogFilters)}
      />
    </div>
  );
}

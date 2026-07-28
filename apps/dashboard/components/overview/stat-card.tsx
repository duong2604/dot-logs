import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@dotlogs/ui';
import type { ComponentType } from 'react';

export interface StatCardProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  loading?: boolean;
}

export function StatCard({ icon: Icon, label, value, loading }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

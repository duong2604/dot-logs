import { Card, CardContent, CardDescription, CardTitle } from '@dotlogs/ui';
import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  SearchIcon,
  UploadCloudIcon,
} from 'lucide-react';
import type { ComponentType } from 'react';

interface Feature {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

const features: Feature[] = [
  {
    icon: UploadCloudIcon,
    title: 'Log ingestion',
    description:
      'Send structured or plain-text logs from any service over a simple HTTP endpoint, authenticated by an API key you issue and control.',
  },
  {
    icon: KeyRoundIcon,
    title: 'API keys you own',
    description:
      'Create, rotate, and revoke keys per workspace. Every key is high-entropy and hashed at rest — the secret is shown to you exactly once.',
  },
  {
    icon: SearchIcon,
    title: 'Real-time search',
    description:
      'Filter by level, source, and time window as logs arrive, so an incident is a query away instead of a grep across servers.',
  },
  {
    icon: LayoutDashboardIcon,
    title: 'Dashboards',
    description:
      'A single view of ingestion volume, error rate, and quota usage — built for a small team that needs signal, not a BI tool.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-12 max-w-xl space-y-3">
        <h2 className="text-3xl font-semibold tracking-tight">
          Everything a small team needs
        </h2>
        <p className="text-muted-foreground">
          No metrics dashboards to configure, no error-grouping heuristics to
          fight — just logs, in and out, fast.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <Card key={feature.title} className="h-full">
            <CardContent className="flex h-full flex-col gap-3 pt-6">
              <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                <feature.icon className="size-5" />
              </div>
              <CardTitle className="text-base">{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

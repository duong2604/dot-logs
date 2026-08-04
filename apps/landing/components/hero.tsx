import { Badge, Button } from '@dotlogs/ui';
import { ArrowRightIcon } from 'lucide-react';
import { signInUrl, signUpUrl } from '../lib/dashboard-links';

const previewLines = [
  {
    level: 'info' as const,
    source: 'checkout-api',
    message: 'payment captured for order #48213',
  },
  {
    level: 'warn' as const,
    source: 'worker-queue',
    message: 'retry 2/5 for job send-receipt',
  },
  {
    level: 'error' as const,
    source: 'auth-service',
    message: 'token verification failed: expired',
  },
  {
    level: 'debug' as const,
    source: 'cache',
    message: 'lru evicted 12 keys (ttl expired)',
  },
];

const levelVariant = {
  info: 'log-info',
  warn: 'log-warn',
  error: 'log-error',
  debug: 'log-debug',
} as const;

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-6 pt-20 pb-24 md:grid-cols-2 md:items-center md:pt-28">
      <div className="space-y-6">
        <Badge variant="secondary" className="rounded-full px-3 py-1">
          Now in early access
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
          Know what your app is doing, the moment it happens.
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Dot Logs is a small, no-nonsense log monitoring service: ship logs
          from any service, search them in real time, and manage API keys you
          actually control.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" asChild>
            <a href={signUpUrl}>
              Get started
              <ArrowRightIcon className="size-4" />
            </a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href={signInUrl}>Sign in</a>
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-1 shadow-lg">
        <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
          <span className="size-2.5 rounded-full bg-log-error/70" />
          <span className="size-2.5 rounded-full bg-log-warn/70" />
          <span className="size-2.5 rounded-full bg-log-info/70" />
          <span className="ml-2 font-mono text-xs text-muted-foreground">
            live tail — production
          </span>
        </div>
        <div className="space-y-2 p-4 font-mono text-xs">
          {previewLines.map((line, i) => (
            <div key={i} className="flex items-start gap-2">
              <Badge variant={levelVariant[line.level]} className="uppercase">
                {line.level}
              </Badge>
              <span className="text-muted-foreground">{line.source}</span>
              <span className="truncate text-foreground/90">
                {line.message}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

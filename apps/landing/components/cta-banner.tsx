import { Button } from '@dotlogs/ui';
import { signUpUrl } from '../lib/dashboard-links';

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col items-center gap-6 rounded-xl border border-border bg-card px-8 py-16 text-center">
        <h2 className="max-w-lg text-3xl font-semibold tracking-tight">
          Start monitoring your logs today
        </h2>
        <p className="max-w-md text-muted-foreground">
          Create a workspace, generate an API key, and start sending logs in a
          few minutes.
        </p>
        <Button size="lg" asChild>
          <a href={signUpUrl}>Get started — it&apos;s free</a>
        </Button>
      </div>
    </section>
  );
}

import { Button, ModeToggle } from '@dotlogs/ui';
import { TerminalIcon } from 'lucide-react';

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#pricing', label: 'Pricing' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#" className="flex items-center gap-2 font-semibold">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <TerminalIcon className="size-4" />
          </span>
          <span className="font-mono">dot-logs</span>
        </a>

        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ModeToggle />
          {/* Cross-app link, plain <a>: /sign-in is served by apps/dashboard, not this
              app — a real hostname/path is a Phase 9 (infra) decision, see PROGRESS.md. */}
          <Button variant="ghost" size="sm" asChild>
            <a href="/sign-in">Sign in</a>
          </Button>
          <Button size="sm" asChild>
            <a href="/sign-up">Get started</a>
          </Button>
        </div>
      </div>
    </header>
  );
}

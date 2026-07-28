import { TerminalIcon } from 'lucide-react';

import { NavLinks } from './nav-links';

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-border md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-border px-4 font-semibold">
        <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <TerminalIcon className="size-4" />
        </span>
        <span className="font-mono">dot-logs</span>
      </div>
      <NavLinks />
    </aside>
  );
}

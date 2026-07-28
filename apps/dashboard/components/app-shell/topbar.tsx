'use client';

import {
  Button,
  ModeToggle,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@dotlogs/ui';
import { MenuIcon, TerminalIcon } from 'lucide-react';
import { useState } from 'react';

import { NavLinks } from './nav-links';
import { UserMenu } from './user-menu';

export function Topbar() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-border px-4 md:px-6">
      <div className="flex items-center gap-2 md:hidden">
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open navigation">
              <MenuIcon className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SheetHeader className="flex-row items-center gap-2 border-b border-border">
              <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <TerminalIcon className="size-4" />
              </span>
              <SheetTitle className="font-mono">dot-logs</SheetTitle>
            </SheetHeader>
            <NavLinks onNavigate={() => setMobileNavOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      <div />

      <div className="flex items-center gap-2">
        <ModeToggle />
        <UserMenu />
      </div>
    </header>
  );
}

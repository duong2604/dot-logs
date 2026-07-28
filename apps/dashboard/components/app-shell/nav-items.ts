import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  ScrollTextIcon,
  SettingsIcon,
} from 'lucide-react';
import type { ComponentType } from 'react';

export interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

export const navItems: NavItem[] = [
  { href: '/', label: 'Overview', icon: LayoutDashboardIcon },
  { href: '/api-keys', label: 'API keys', icon: KeyRoundIcon },
  { href: '/logs', label: 'Logs', icon: ScrollTextIcon },
  { href: '/settings', label: 'Settings', icon: SettingsIcon },
];

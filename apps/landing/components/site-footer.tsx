import { TerminalIcon } from 'lucide-react';

const columns = [
  {
    title: 'Product',
    links: ['Features', 'Pricing', 'Changelog'],
  },
  {
    title: 'Company',
    links: ['About', 'Blog', 'Contact'],
  },
  {
    title: 'Legal',
    links: ['Privacy', 'Terms'],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <TerminalIcon className="size-4" />
            </span>
            <span className="font-mono">dot-logs</span>
          </div>
          <p className="max-w-xs text-sm text-muted-foreground">
            A small-scale log monitoring service, built as a portfolio project.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title} className="space-y-3 text-sm">
            <p className="font-medium text-foreground">{column.title}</p>
            <ul className="space-y-2 text-muted-foreground">
              {column.links.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="transition-colors hover:text-foreground"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60 px-6 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Dot Logs. All rights reserved.
      </div>
    </footer>
  );
}

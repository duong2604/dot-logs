import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Separator,
} from '@dotlogs/ui';
import type { ReactNode } from 'react';

export interface AuthCardProps {
  title: string;
  description: string;
  submitLabel: string;
  footer: ReactNode;
}

// Static layout only — every control is disabled. Clerk's hosted components replace this
// entire card in Phase 3 (see CLAUDE.md roadmap); this exists purely to prove out the
// visual shell ahead of auth logic.
export function AuthCard({
  title,
  description,
  submitLabel,
  footer,
}: AuthCardProps) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="items-center text-center">
        <Badge variant="secondary" className="mb-2">
          Sign-in arrives in Phase 3
        </Badge>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" disabled>
            Continue with GitHub
          </Button>
          <Button variant="outline" disabled>
            Continue with Google
          </Button>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Separator className="flex-1" />
          or
          <Separator className="flex-1" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            disabled
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            disabled
          />
        </div>
        <Button className="w-full" disabled>
          {submitLabel}
        </Button>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        {footer}
      </CardFooter>
    </Card>
  );
}

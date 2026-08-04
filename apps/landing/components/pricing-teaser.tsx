import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
} from '@dotlogs/ui';
import { CheckIcon } from 'lucide-react';
import { signUpUrl } from '../lib/dashboard-links';

interface Tier {
  name: string;
  price: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

const tiers: Tier[] = [
  {
    name: 'Hobby',
    price: '$0',
    description: 'For a single personal project.',
    features: [
      '1 workspace',
      '5 API keys',
      '7-day log retention',
      '1M logs / month',
    ],
  },
  {
    name: 'Team',
    price: '$29',
    description: 'For a small team running production services.',
    features: [
      'Unlimited workspaces',
      'Unlimited API keys',
      '30-day log retention',
      '25M logs / month',
      'Real-time search',
    ],
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Talk to us',
    description: 'Custom retention, volume, and support.',
    features: ['Custom retention', 'Custom volume', 'Priority support', 'SSO'],
  },
];

export function PricingTeaser() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-12 max-w-xl space-y-3">
        <h2 className="text-3xl font-semibold tracking-tight">
          Simple, predictable pricing
        </h2>
        <p className="text-muted-foreground">
          Pricing here is illustrative — billing isn&apos;t wired up yet.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {tiers.map((tier) => (
          <Card
            key={tier.name}
            className={tier.highlighted ? 'border-primary shadow-md' : ''}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{tier.name}</CardTitle>
                {tier.highlighted && <Badge>Popular</Badge>}
              </div>
              <div className="flex items-baseline gap-1 pt-2">
                <span className="text-3xl font-semibold">{tier.price}</span>
                {tier.price.startsWith('$') && (
                  <span className="text-sm text-muted-foreground">/ month</span>
                )}
              </div>
              <CardDescription>{tier.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Separator className="mb-4" />
              <ul className="space-y-2 text-sm">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <CheckIcon className="size-4 shrink-0 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={tier.highlighted ? 'default' : 'outline'}
                asChild
              >
                <a href={signUpUrl}>Get started</a>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}

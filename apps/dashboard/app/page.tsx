import { env } from '../env';
import type { components } from '../generated/api-types';
import { toHealthViewModel } from '../lib/health';

type HealthResponseDto = components['schemas']['HealthResponseDto'];

async function getHealth(): Promise<HealthResponseDto | null> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URI}/health`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as HealthResponseDto;
  } catch {
    return null;
  }
}

export default async function DashboardHomePage() {
  const health = await getHealth();
  const viewModel = health ? toHealthViewModel(health) : null;

  return (
    <main>
      <h1>Dot Logs Dashboard</h1>
      <p>Dashboard placeholder — Phase 0 scaffold.</p>
      <p>{viewModel ? viewModel.label : 'API is unreachable'}</p>
    </main>
  );
}

import Link from 'next/link';

import { AuthCard } from '../../../components/auth/auth-card';

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create your workspace"
      description="Start sending logs in a few minutes."
      submitLabel="Create account"
      footer={
        <p>
          Already have an account?{' '}
          <Link
            href="/sign-in"
            className="font-medium text-foreground hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    />
  );
}

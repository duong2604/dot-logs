import { SignInButton } from '@clerk/nextjs';

import { AuthCard } from '../../../../components/auth/auth-card';

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create your workspace"
      description="Start sending logs in a few minutes."
      submitLabel="Create account"
      footer={
        <p>
          Already have an account?{' '}
          <SignInButton>
            <button className="font-medium text-foreground hover:underline">
              Sign in
            </button>
          </SignInButton>
        </p>
      }
    />
  );
}

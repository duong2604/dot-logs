import { SignUpButton } from '@clerk/nextjs';
import { AuthCard } from '../../../../components/auth/auth-card';

export default function SignInPage() {
  return (
    <AuthCard
      title="Sign in to Dot Logs"
      description="Access your workspace, API keys, and logs."
      submitLabel="Continue"
      footer={
        <p>
          Don&apos;t have an account?{' '}
          <SignUpButton>
            <button className="font-medium text-foreground hover:underline">
              Sign up
            </button>
          </SignUpButton>
        </p>
      }
    />
  );
}

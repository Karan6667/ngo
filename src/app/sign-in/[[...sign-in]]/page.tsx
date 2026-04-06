import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary)',
      }}
    >
      <div className="animate-scale-in">
        <SignIn
          afterSignInUrl="/api/auth/redirect"
          signUpUrl="/sign-up"
        />
      </div>
    </div>
  );
}

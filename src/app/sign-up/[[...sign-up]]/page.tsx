import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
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
        <SignUp
          afterSignUpUrl="/api/auth/redirect"
          signInUrl="/sign-in"
        />
      </div>
    </div>
  );
}

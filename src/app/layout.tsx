import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import './globals.css';

export const metadata: Metadata = {
  title: 'SevaLink | AI-Powered Volunteer Coordination',
  description: 'Real-time AI-powered volunteer coordination platform with predictive analytics, smart matching, and community impact tracking.',
  keywords: ['volunteer', 'coordination', 'AI', 'community', 'NGO', 'disaster response'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: '#6c5ce7',
          colorBackground: '#12121a',
          colorInputBackground: '#1a1a2e',
          colorInputText: '#ffffff',
          borderRadius: '12px',
        },
      }}
    >
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}

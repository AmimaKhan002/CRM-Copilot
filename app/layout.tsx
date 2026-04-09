import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CopilotCRM — AI Support Platform',
  description: 'AI-powered CRM support copilot with Gemini assistance',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://rsms.me/" />
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}

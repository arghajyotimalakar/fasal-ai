import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fasal AI – फसल AI | AI Crop Disease Detector for Indian Farmers',
  description:
    'Take a photo of your diseased crop and get instant AI-powered diagnosis and treatment advice in Hindi & English. Free for all farmers.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#16a34a',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <body className="min-h-screen bg-fasal-light font-sans antialiased">{children}</body>
    </html>
  );
}

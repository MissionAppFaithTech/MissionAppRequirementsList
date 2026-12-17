import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { DM_Sans } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  title: 'Especificação de Requisitos do Mission App',
  description:
    'Requisitos funcionais e não funcionais do Mission App, plataforma para conscientizar igrejas do trabalho missionário.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={dmSans.variable} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main-content">
          Pular para o conteúdo principal
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

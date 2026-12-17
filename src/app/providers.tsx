'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { AppThemeProvider } from '@/theme/AppThemeProvider';

export function Providers({ children }: { children: ReactNode }) {
  // Same choice as MissionAppFrontend: only the explicit toggle changes the theme.
  return (
    <AppRouterCacheProvider>
      <ThemeProvider attribute="class" defaultTheme="light">
        <AppThemeProvider>{children}</AppThemeProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}

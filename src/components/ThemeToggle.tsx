'use client';

import { useTheme } from 'next-themes';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import useHasMounted from '@/lib/useHasMounted';

/** Light/dark toggle; next-themes owns the choice and AppThemeProvider mirrors it into MUI. */
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasMounted();
  if (!mounted) return <IconButton aria-label="Alternar tema" size="large" disabled />;
  const isDark = resolvedTheme === 'dark';
  const label = isDark ? 'Ativar modo claro' : 'Ativar modo escuro';
  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} onClick={() => setTheme(isDark ? 'light' : 'dark')} size="large" sx={{ color: 'inherit' }}>
        {isDark ? <LightModeIcon /> : <DarkModeIcon />}
      </IconButton>
    </Tooltip>
  );
}

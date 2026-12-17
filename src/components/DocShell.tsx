'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Image from 'next/image';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Drawer from '@mui/material/Drawer';
import Fab from '@mui/material/Fab';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Zoom from '@mui/material/Zoom';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ThemeToggle from './ThemeToggle';
import SearchDialog from './SearchDialog';
import type { NavGroup, NavItem } from './types';
import type { SearchEntry } from '@/lib/search';
import { goToAnchor, useActiveAnchor } from '@/lib/useActiveAnchor';

const SIDEBAR_WIDTH = 300;
const TOC_WIDTH = 248;
const HEADER_HEIGHT = 64;

type Props = { groups: NavGroup[]; index: SearchEntry[]; children: ReactNode };

function Sidebar({ groups, active, onNavigate }: { groups: NavGroup[]; active: string | null; onNavigate: (a: string) => void }) {
  return (
    <Box component="nav" aria-label="Sumário dos requisitos" sx={{ px: 1.5, py: 2 }}>
      {groups.map((group) => (
        <Box key={group.id} sx={{ mb: 2.5 }}>
          <Typography
            component="h2"
            id={`nav-${group.id}`}
            sx={{ px: 1.5, mb: 1, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'accent.main' }}
          >
            {group.label}
          </Typography>
          <Box component="ul" aria-labelledby={`nav-${group.id}`} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {group.items.map((item) => {
              const current = item.anchor === active;
              return (
                <li key={item.anchor}>
                  <ButtonBase
                    component="a"
                    href={`#${item.anchor}`}
                    aria-current={current ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.anchor);
                    }}
                    sx={{
                      display: 'flex',
                      width: '100%',
                      justifyContent: 'flex-start',
                      alignItems: 'baseline',
                      gap: 1,
                      px: 1.5,
                      py: 0.9,
                      minHeight: 44,
                      borderRadius: '10px',
                      textAlign: 'left',
                      fontSize: '0.9rem',
                      lineHeight: 1.35,
                      color: current ? 'primary.main' : 'text.secondary',
                      fontWeight: current ? 700 : 500,
                      bgcolor: current ? 'var(--mui-palette-brandFill-light)' : 'transparent',
                      boxShadow: current ? 'inset 3px 0 0 var(--mui-palette-accent-main)' : 'none',
                      '&:hover': { bgcolor: 'var(--mui-palette-brandFill-light)', color: 'text.primary' },
                    }}
                  >
                    <Box component="span" sx={{ minWidth: 44, fontVariantNumeric: 'tabular-nums', fontWeight: 700, fontSize: '0.8rem' }}>
                      {item.code}
                    </Box>
                    <span>{item.title}</span>
                  </ButtonBase>
                </li>
              );
            })}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function OnThisPage({ item, active, onNavigate }: { item: NavItem | undefined; active: string | null; onNavigate: (a: string) => void }) {
  if (!item || item.sections.length === 0) return null;
  return (
    <Box component="nav" aria-label={`Nesta seção: ${item.code}`} sx={{ py: 3, pr: 2 }}>
      <Typography component="h2" sx={{ mb: 1, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'text.secondary' }}>
        Nesta seção
      </Typography>
      <Typography sx={{ mb: 1.5, fontSize: '0.85rem', fontWeight: 600 }}>
        {item.code} · {item.title}
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, borderLeft: 1, borderColor: 'divider' }}>
        {item.sections.map((s) => {
          const current = s.anchor === active;
          return (
            <li key={s.anchor}>
              <Box
                component="a"
                href={`#${s.anchor}`}
                aria-current={current ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(s.anchor);
                }}
                sx={{
                  display: 'block',
                  py: 0.5,
                  pl: 1.5 + (s.depth - 2) * 1.5,
                  ml: '-1px',
                  borderLeft: 2,
                  borderColor: current ? 'accent.main' : 'transparent',
                  fontSize: '0.8rem',
                  lineHeight: 1.4,
                  textDecoration: 'none',
                  color: current ? 'text.primary' : 'text.secondary',
                  fontWeight: current ? 700 : 400,
                  '&:hover': { color: 'text.primary', textDecoration: 'none' },
                }}
              >
                <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums', mr: 0.75 }}>
                  {s.code.split(' ')[1]}
                </Box>
                {s.title}
              </Box>
            </li>
          );
        })}
      </Box>
    </Box>
  );
}

export default function DocShell({ groups, index, children }: Props) {
  const items = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const activeItemAnchor = useActiveAnchor(items.map((i) => i.anchor));
  const activeItem = items.find((i) => i.anchor === activeItemAnchor);
  const activeSection = useActiveAnchor(activeItem?.sections.map((s) => s.anchor) ?? []);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('main a[href^="#"]');
      const anchor = link?.getAttribute('href')?.slice(1);
      if (!anchor || !document.getElementById(anchor)) return;
      e.preventDefault();
      goToAnchor(anchor);
    };
    const onScroll = () => setShowTop(window.scrollY > 300);
    onScroll();
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const navigate = (anchor: string) => {
    setDrawerOpen(false);
    setSearchOpen(false);
    // Let the drawer/dialog release the scroll lock before scrolling.
    window.setTimeout(() => goToAnchor(anchor), 0);
  };

  const sidebar = <Sidebar groups={groups} active={activeItemAnchor} onNavigate={navigate} />;

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          height: HEADER_HEIGHT,
          justifyContent: 'center',
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ gap: { xs: 0.5, sm: 1.5 }, px: { xs: 1, sm: 2 } }}>
          <IconButton
            aria-label="Abrir sumário"
            aria-controls="mobile-sidebar"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { md: 'none' }, minWidth: 44, minHeight: 44 }}
          >
            <MenuIcon />
          </IconButton>
          <Box component="a" href="#top" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'inherit', textDecoration: 'none', minWidth: 0, '&:hover': { textDecoration: 'none', color: 'inherit' } }}>
            <Image src="/img/MissionAppLogo.png" alt="" width={36} height={36} priority style={{ borderRadius: 8 }} />
            <Box
              sx={{
                minWidth: 0,
                // Visually hidden on phones (only the logo shows), but still the link's accessible name.
                '@media (max-width: 599.95px)': { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' },
              }}
            >
              <Typography sx={{ fontWeight: 700, lineHeight: 1.1 }}>Mission App</Typography>
              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', lineHeight: 1.2 }}>Especificação de requisitos</Typography>
            </Box>
          </Box>
          <Box sx={{ flex: 1 }} />
          <ButtonBase
            onClick={() => setSearchOpen(true)}
            aria-keyshortcuts="Control+K /"
            aria-haspopup="dialog"
            sx={{
              display: 'flex',
              gap: 1,
              justifyContent: 'flex-start',
              width: { xs: 44, sm: 280, md: 360 },
              minHeight: 44,
              px: { xs: 0, sm: 1.5 },
              borderRadius: '10px',
              border: 1,
              borderColor: { xs: 'transparent', sm: 'divider' },
              bgcolor: { xs: 'transparent', sm: 'var(--mui-palette-brandFill-light)' },
              color: 'text.secondary',
              fontSize: '0.9rem',
            }}
          >
            <SearchIcon sx={{ mx: { xs: 'auto', sm: 0 } }} />
            <Box
              component="span"
              sx={{
                flex: 1,
                textAlign: 'left',
                '@media (max-width: 599.95px)': { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' },
              }}
            >
              Buscar requisito…
            </Box>
            <Box component="kbd" sx={{ display: { xs: 'none', sm: 'inline' }, fontFamily: 'inherit', fontSize: '0.75rem', px: 0.75, py: 0.25, borderRadius: '6px', border: 1, borderColor: 'divider' }}>
              Ctrl K
            </Box>
          </ButtonBase>
          <ThemeToggle />
        </Toolbar>
      </AppBar>

      <Drawer
        id="mobile-sidebar"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ display: { md: 'none' } }}
        slotProps={{ paper: { sx: { width: { xs: '85vw', sm: SIDEBAR_WIDTH }, maxWidth: SIDEBAR_WIDTH } } }}
      >
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            minHeight: HEADER_HEIGHT,
            px: 2,
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Image src="/img/MissionAppLogo.png" alt="" width={32} height={32} style={{ borderRadius: 8 }} />
          <Typography sx={{ flex: 1, fontWeight: 700 }}>Sumário</Typography>
          <IconButton aria-label="Fechar sumário" onClick={() => setDrawerOpen(false)} sx={{ minWidth: 44, minHeight: 44 }}>
            <CloseIcon />
          </IconButton>
        </Box>
        {sidebar}
      </Drawer>

      <Box sx={{ display: 'flex', alignItems: 'flex-start', maxWidth: 1480, mx: 'auto' }}>
        <Box
          component="aside"
          sx={{
            display: { xs: 'none', md: 'block' },
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            position: 'sticky',
            top: HEADER_HEIGHT,
            height: `calc(100vh - ${HEADER_HEIGHT}px)`,
            overflowY: 'auto',
            borderRight: 1,
            borderColor: 'divider',
          }}
        >
          {sidebar}
        </Box>

        <Box
          component="main"
          id="main-content"
          tabIndex={-1}
          sx={{ flex: 1, minWidth: 0, px: { xs: 2, sm: 3, md: 5 }, pb: 12, outline: 'none' }}
        >
          <Box sx={{ maxWidth: 820, mx: 'auto' }}>{children}</Box>
        </Box>

        <Box
          component="aside"
          sx={{
            display: { xs: 'none', lg: 'block' },
            width: TOC_WIDTH,
            flexShrink: 0,
            position: 'sticky',
            top: HEADER_HEIGHT,
            maxHeight: `calc(100vh - ${HEADER_HEIGHT}px)`,
            overflowY: 'auto',
          }}
        >
          <OnThisPage item={activeItem} active={activeSection} onNavigate={navigate} />
        </Box>
      </Box>

      <Zoom in={showTop}>
        <Tooltip title="Voltar ao topo" placement="left">
          <Fab
            color="primary"
            size="medium"
            aria-label="Voltar ao topo"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              document.getElementById('main-content')?.focus({ preventScroll: true });
            }}
            sx={{ position: 'fixed', right: { xs: 16, md: 24 }, bottom: { xs: 16, md: 24 } }}
          >
            <KeyboardArrowUpIcon />
          </Fab>
        </Tooltip>
      </Zoom>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} onSelect={navigate} index={index} />
    </>
  );
}

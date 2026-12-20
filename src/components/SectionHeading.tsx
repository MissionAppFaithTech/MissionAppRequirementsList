'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import LinkIcon from '@mui/icons-material/Link';
import CheckIcon from '@mui/icons-material/Check';
import { SCROLL_MARGIN, goToAnchor } from '@/lib/navigation';

type Props = { as: 'h3' | 'h4' | 'h5' | 'h6'; id: string; code: string; title: string };

const SIZES = {
  h3: { xs: '1.35rem', md: '1.6rem' },
  h4: { xs: '1.1rem', md: '1.2rem' },
  h5: { xs: '1rem', md: '1.05rem' },
  h6: { xs: '0.95rem', md: '1rem' },
} as const;

/**
 * Numbered heading that flows like text: code chip, title, then the "copy link" button glued to the
 * title's last word, so on narrow screens the button never wraps onto a line of its own.
 */
export default function SectionHeading({ as, id, code, title }: Props) {
  const [copied, setCopied] = useState(false);
  const words = title.split(' ');
  const lastWord = words.pop() ?? '';
  const head = words.length ? `${words.join(' ')} ` : '';

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      goToAnchor(id);
    }
  };

  return (
    <Box
      component={as}
      id={id}
      sx={{
        scrollMarginTop: SCROLL_MARGIN,
        mt: as === 'h3' ? { xs: 5, md: 7 } : { xs: 3.5, md: 4 },
        mb: 1.5,
        fontSize: SIZES[as],
        fontWeight: as === 'h3' ? 700 : 600,
        lineHeight: 1.35,
        color: 'text.primary',
        '&:hover .copy-link, & .copy-link:focus-visible': { opacity: 1 },
      }}
    >
      <Box
        component="span"
        sx={{
          display: 'inline-block',
          mr: 1,
          verticalAlign: '0.1em',
          fontSize: '0.75em',
          fontWeight: 700,
          lineHeight: 1.4,
          letterSpacing: '0.02em',
          px: 1,
          py: 0.1,
          borderRadius: '6px',
          bgcolor: 'var(--mui-palette-accent-main)',
          color: 'var(--mui-palette-accent-contrastText)',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {code}
      </Box>
      <span data-heading-title>
        {head}
        <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
          {lastWord}
          <Tooltip title={copied ? 'Link copiado' : 'Copiar link'}>
            <IconButton
              className="copy-link"
              aria-label={copied ? `Link de ${code} copiado` : `Copiar link de ${code}`}
              onClick={copy}
              size="small"
              sx={{
                // 44px touch target that does not stretch the line: negative block margins absorb it.
                width: 44,
                height: 44,
                my: '-12px',
                ml: 0.25,
                verticalAlign: 'middle',
                opacity: { xs: 0.75, md: 0 },
                transition: 'opacity 120ms',
                color: 'text.secondary',
              }}
            >
              {copied ? <CheckIcon sx={{ fontSize: '1.1rem' }} /> : <LinkIcon sx={{ fontSize: '1.1rem' }} />}
            </IconButton>
          </Tooltip>
        </Box>
      </span>
    </Box>
  );
}

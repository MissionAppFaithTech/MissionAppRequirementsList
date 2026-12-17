'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import LinkIcon from '@mui/icons-material/Link';
import CheckIcon from '@mui/icons-material/Check';

type Props = { as: 'h3' | 'h4' | 'h5' | 'h6'; id: string; code: string; title: string };

const SIZES = {
  h3: { xs: '1.35rem', md: '1.6rem' },
  h4: { xs: '1.1rem', md: '1.2rem' },
  h5: { xs: '1rem', md: '1.05rem' },
  h6: { xs: '0.95rem', md: '1rem' },
} as const;

/** Numbered heading: code chip, title and a "copy link" button for its anchor. */
export default function SectionHeading({ as, id, code, title }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.hash = id;
    }
  };

  return (
    <Box
      component={as}
      id={id}
      data-spy-section={as === 'h3' ? undefined : 'true'}
      sx={{
        scrollMarginTop: { xs: 80, md: 96 },
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 1,
        mt: as === 'h3' ? { xs: 5, md: 7 } : { xs: 3.5, md: 4 },
        mb: 1.5,
        fontSize: SIZES[as],
        fontWeight: as === 'h3' ? 700 : 600,
        lineHeight: 1.3,
        color: 'text.primary',
        '&:hover .copy-link, & .copy-link:focus-visible': { opacity: 1 },
      }}
    >
      <Box
        component="span"
        sx={{
          fontSize: '0.75em',
          fontWeight: 700,
          letterSpacing: '0.02em',
          px: 1,
          py: 0.25,
          borderRadius: '6px',
          bgcolor: 'var(--mui-palette-accent-main)',
          color: 'var(--mui-palette-accent-contrastText)',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {code}
      </Box>
      <Box component="span" sx={{ minWidth: 0 }}>
        {title}
      </Box>
      <Tooltip title={copied ? 'Link copiado' : 'Copiar link'}>
        <IconButton
          className="copy-link"
          aria-label={copied ? `Link de ${code} copiado` : `Copiar link de ${code}`}
          onClick={copy}
          size="small"
          sx={{ opacity: { xs: 0.7, md: 0 }, transition: 'opacity 120ms', minWidth: 44, minHeight: 44 }}
        >
          {copied ? <CheckIcon fontSize="small" /> : <LinkIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}

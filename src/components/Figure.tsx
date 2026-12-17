'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

/** Mockup image with caption; clicking opens it full screen. */
type Props = { src: string; alt: string; caption: string; width: number; height: number };

export default function Figure({ src, alt, caption, width, height }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Box component="figure" sx={{ m: 0, my: 3 }}>
      <ButtonBase
        onClick={() => setOpen(true)}
        aria-label={`Ampliar imagem: ${alt}`}
        sx={{
          display: 'block',
          width: '100%',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          cursor: 'zoom-in',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={encodeURI(src)}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          style={{ display: 'block', width: '100%', height: 'auto' }}
        />
      </ButtonBase>
      {caption && (
        <Box
          component="figcaption"
          sx={{ mt: 1, fontSize: '0.875rem', color: 'text.secondary', textAlign: 'center', fontStyle: 'italic' }}
        >
          {caption}
        </Box>
      )}
      <Lightbox
        open={open}
        close={() => setOpen(false)}
        slides={[{ src: encodeURI(src), alt }]}
        render={{ buttonPrev: () => null, buttonNext: () => null }}
        labels={{ Close: 'Fechar' }}
      />
    </Box>
  );
}

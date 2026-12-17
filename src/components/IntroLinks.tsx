import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import GitHubIcon from '@mui/icons-material/GitHub';
import DesignServicesOutlinedIcon from '@mui/icons-material/DesignServicesOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import type { ReactNode } from 'react';

const LINKS: { label: string; href: string; icon: ReactNode }[] = [
  { label: 'GitHub', href: 'https://github.com/MissionAppFaithTech', icon: <GitHubIcon /> },
  {
    label: 'Design no Figma',
    href: 'https://www.figma.com/design/uMAwJPYKaEoN7ScjAmgZ6O/Mission-app?node-id=902-4759&p=f&t=JOHO8mUWnhJbfhKs-0',
    icon: <DesignServicesOutlinedIcon />,
  },
  {
    label: 'Checklist de implementação',
    href: 'https://mission-app-requirements-checklist.vercel.app/',
    icon: <FactCheckOutlinedIcon />,
  },
];

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

/** Project links as labeled buttons; stacked full width on phones (Frontend mobile-first rule). */
export default function IntroLinks() {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} useFlexGap spacing={1.5} sx={{ mt: 3, flexWrap: 'wrap' }}>
      {LINKS.map((link) => (
        <Button
          key={link.href}
          component="a"
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          variant="outlined"
          startIcon={link.icon}
          endIcon={<OpenInNewIcon sx={{ fontSize: '1rem !important', opacity: 0.7 }} />}
          sx={{
            width: { xs: '100%', sm: 'auto' },
            justifyContent: { xs: 'flex-start', sm: 'center' },
            minHeight: 44,
            px: 2,
            borderRadius: '10px',
            fontSize: '0.9rem',
            fontWeight: 600,
            textDecoration: 'none',
            '& .MuiButton-endIcon': { ml: { xs: 'auto', sm: 1 } },
            '&:hover': { textDecoration: 'none' },
          }}
        >
          {link.label}
          <span style={visuallyHidden}> (abre em nova aba)</span>
        </Button>
      ))}
    </Stack>
  );
}

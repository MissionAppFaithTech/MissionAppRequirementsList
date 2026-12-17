import path from 'node:path';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import DocShell from '@/components/DocShell';
import SectionHeading from '@/components/SectionHeading';
import type { NavGroup } from '@/components/types';
import { flattenSections, loadRequirements, type Requirement } from '@/lib/requirements';
import { buildSearchIndex } from '@/lib/search';
import { renderMarkdown } from '@/lib/markdown';

const GROUPS = [
  { id: 'rf', label: 'Requisitos funcionais' },
  { id: 'nf', label: 'Requisitos não funcionais' },
] as const;

function navGroups(requirements: Requirement[]): NavGroup[] {
  return GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    items: requirements
      .filter((r) => r.kind === g.id)
      .map((r) => ({
        anchor: r.anchor,
        code: r.code,
        title: r.title,
        sections: flattenSections(r.sections).map(({ anchor, code, title, depth }) => ({ anchor, code, title, depth })),
      })),
  }));
}

export default function Page() {
  const requirements = loadRequirements(path.join(process.cwd(), 'content'));
  const index = buildSearchIndex(requirements);

  return (
    <DocShell groups={navGroups(requirements)} index={index}>
      <Box component="header" id="top" sx={{ pt: { xs: 4, md: 6 }, pb: 2, scrollMarginTop: 80 }}>
        <Typography sx={{ color: 'accent.main', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Mission App · FaithTech
        </Typography>
        <Typography component="h1" sx={{ mt: 1, fontWeight: 700, fontSize: { xs: '1.9rem', sm: '2.4rem', md: '2.9rem' }, lineHeight: 1.15 }}>
          Especificação de Requisitos do Mission App
        </Typography>
        <Typography sx={{ mt: 2, fontSize: { xs: '1rem', md: '1.1rem' }, color: 'text.secondary', maxWidth: 680 }}>
          Plataforma para conscientizar Igrejas do trabalho missionário realizado ao redor do mundo através de Campanhas
          Missionárias recorrentes.
        </Typography>
        <Box sx={{ mt: 2.5, display: 'flex', flexWrap: 'wrap', gap: 2, fontSize: '0.95rem' }}>
          <a href="https://github.com/MissionAppFaithTech" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://www.figma.com/design/uMAwJPYKaEoN7ScjAmgZ6O/Mission-app?node-id=902-4759&p=f&t=JOHO8mUWnhJbfhKs-0" target="_blank" rel="noopener noreferrer">
            Design no Figma
          </a>
          <a href="https://mission-app-requirements-checklist.vercel.app/" target="_blank" rel="noopener noreferrer">Checklist de implementação</a>
        </Box>
        <Typography sx={{ mt: 2, fontSize: '0.85rem', color: 'text.secondary' }}>
          Dica: pressione <kbd>Ctrl</kbd> + <kbd>K</kbd> ou <kbd>/</kbd> para buscar em todo o texto.
        </Typography>
      </Box>

      {GROUPS.map((group) => (
        <Box component="section" key={group.id} aria-labelledby={`group-${group.id}`}>
          <Typography
            component="h2"
            id={`group-${group.id}`}
            sx={{ mt: { xs: 5, md: 7 }, pb: 1.5, borderBottom: 2, borderColor: 'accent.main', fontWeight: 700, fontSize: { xs: '1.5rem', md: '1.9rem' } }}
          >
            {group.label}
          </Typography>
          {requirements
            .filter((r) => r.kind === group.id)
            .map((r) => (
              <Box component="article" key={r.anchor} aria-labelledby={r.anchor}>
                <SectionHeading as="h3" id={r.anchor} code={r.code} title={r.title} />
                <div className="prose">{renderMarkdown(r.markdown, r.kind)}</div>
              </Box>
            ))}
        </Box>
      ))}
    </DocShell>
  );
}

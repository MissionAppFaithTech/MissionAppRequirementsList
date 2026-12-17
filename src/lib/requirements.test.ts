import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { flattenSections, loadRequirements, UnknownReferenceError } from './requirements';

const contentDir = path.join(process.cwd(), 'content');
const requirements = loadRequirements(contentDir);
const all = requirements.flatMap((r) => [r, ...flattenSections(r.sections)]);

// Anchors published by the legacy single-page site (its sidebar). Links saved to them must keep working.
const LEGACY_ANCHORS = [
  ...Array.from({ length: 25 }, (_, i) => `rf-${i + 1}`),
  ...Array.from({ length: 6 }, (_, i) => `rnf-${i + 1}`),
  'rnf-1-1', 'rnf-1-2', 'rnf-1-3', 'rnf-1-4', 'rnf-1-5',
  'rnf-2-1', 'rnf-2-2', 'rnf-2-3', 'rnf-2-4', 'rnf-2-5',
  'rnf-3-1',
  'rnf-4-1', 'rnf-4-2', 'rnf-4-3', 'rnf-4-4', 'rnf-4-5',
  'rnf-5-1', 'rnf-5-2', 'rnf-5-3',
  'rnf-6-1',
];

describe('loadRequirements (real content)', () => {
  it('loads RF 1–25 then NF 1–6, in order', () => {
    expect(requirements.map((r) => r.code)).toEqual([
      ...Array.from({ length: 25 }, (_, i) => `RF ${i + 1}`),
      ...Array.from({ length: 6 }, (_, i) => `NF ${i + 1}`),
    ]);
  });

  it('reads the titles from the content', () => {
    const byCode = new Map(requirements.map((r) => [r.code, r.title]));
    expect(byCode.get('RF 1')).toBe('Autenticação e Acesso');
    expect(byCode.get('RF 21')).toBe('Campanhas da Igreja Perseguida e Personas');
    expect(byCode.get('NF 1')).toBe('Segurança');
  });

  it('keeps every anchor the legacy site published', () => {
    const anchors = new Set(all.map((n) => n.anchor));
    expect(LEGACY_ANCHORS.filter((a) => !anchors.has(a))).toEqual([]);
  });

  it('gives every sub-item an anchor derived from its number', () => {
    const find = (code: string) => all.find((n) => n.code === code);
    expect(find('RF 21.4.5')).toMatchObject({ anchor: 'rf-21-4-5', title: 'Página da Persona' });
    expect(find('RF 18.5.1')).toMatchObject({ anchor: 'rf-18-5-1', title: 'Aba de Denunciados' });
    expect(find('NF 1.5')).toMatchObject({ anchor: 'rnf-1-5', title: 'Proteção de Identidades da Igreja Perseguida' });
  });

  it('nests sub-items under their parent', () => {
    const rf21 = requirements.find((r) => r.code === 'RF 21')!;
    const personas = rf21.sections.find((s) => s.code === 'RF 21.4')!;
    expect(personas.children.map((s) => s.code)).toEqual([
      'RF 21.4.1', 'RF 21.4.2', 'RF 21.4.3', 'RF 21.4.4', 'RF 21.4.5', 'RF 21.4.6',
    ]);
  });

  it('has unique anchors', () => {
    const anchors = all.map((n) => n.anchor);
    expect(anchors.filter((a, i) => anchors.indexOf(a) !== i)).toEqual([]);
  });

  it('keeps the plain text of each sub-item for search', () => {
    const find = (code: string) => all.find((n) => n.code === code)!;
    expect(find('RF 21.4.6').text).toContain('Esta história não está mais disponível');
  });

  it('separates list items with a space in the plain text', () => {
    const find = (code: string) => all.find((n) => n.code === code)!;
    expect(find('NF 4.5').text).toContain('do usuário. Respeito à privacidade');
  });
});

describe('loadRequirements (references)', () => {
  it('rejects a citation of a requirement that does not exist, naming it', () => {
    const dir = path.join(__dirname, '__fixtures__', 'broken');
    expect(() => loadRequirements(dir)).toThrow(UnknownReferenceError);
    expect(() => loadRequirements(dir)).toThrow(/RF 99\.9/);
  });
});

import { describe, expect, it } from 'vitest';
import { buildSearchIndex, normalize, search, type SearchEntry } from './search';
import type { Requirement } from './requirements';

const requirement = (overrides: Partial<Requirement>): Requirement => ({
  kind: 'rf',
  number: 1,
  code: 'RF 1',
  anchor: 'rf-1',
  title: '',
  text: '',
  markdown: '',
  sections: [],
  ...overrides,
});

const fixture: Requirement[] = [
  requirement({
    number: 21,
    code: 'RF 21',
    anchor: 'rf-21',
    title: 'Campanhas da Igreja Perseguida e Personas',
    sections: [
      {
        code: 'RF 21.4',
        number: '21.4',
        anchor: 'rf-21-4',
        title: 'Personas',
        depth: 2,
        text: 'Personas são usadas para apresentar histórias.',
        children: [
          {
            code: 'RF 21.4.5',
            number: '21.4.5',
            anchor: 'rf-21-4-5',
            title: 'Página da Persona',
            depth: 3,
            text: 'Cada Persona possui uma página exclusiva, sempre vinculada à sua campanha.',
            children: [],
          },
        ],
      },
    ],
  }),
  requirement({
    kind: 'nf',
    number: 1,
    code: 'NF 1',
    anchor: 'rnf-1',
    title: 'Segurança',
    sections: [
      {
        code: 'NF 1.2',
        number: '1.2',
        anchor: 'rnf-1-2',
        title: 'Conformidade com a LGPD',
        depth: 2,
        text: 'Garantir o direito ao esquecimento e tratar a religião como dado sensível.',
        children: [],
      },
    ],
  }),
];

const index: SearchEntry[] = buildSearchIndex(fixture);
const anchors = (q: string) => search(index, q).map((r) => r.anchor);

describe('search', () => {
  it('indexes every requirement and sub-item with its parent title', () => {
    expect(index.map((e) => e.anchor)).toEqual(['rf-21', 'rf-21-4', 'rf-21-4-5', 'rnf-1', 'rnf-1-2']);
    expect(index.find((e) => e.anchor === 'rf-21-4-5')?.parentTitle).toBe(
      'Campanhas da Igreja Perseguida e Personas',
    );
  });

  it('returns nothing for a blank query', () => {
    expect(search(index, '   ')).toEqual([]);
  });

  it('ignores accents and case in both directions', () => {
    expect(anchors('pagina da persona')).toContain('rf-21-4-5');
    expect(anchors('RELIGIÃO')).toEqual(['rnf-1-2']);
  });

  it('finds words in the full text, not only in titles', () => {
    expect(anchors('esquecimento')).toEqual(['rnf-1-2']);
  });

  it('requires every word of the query', () => {
    expect(anchors('persona esquecimento')).toEqual([]);
    expect(anchors('página exclusiva')).toEqual(['rf-21-4-5']);
  });

  it('finds a sub-item by its code, with or without the prefix', () => {
    expect(anchors('21.4.5')[0]).toBe('rf-21-4-5');
    expect(anchors('RF 21.4.5')[0]).toBe('rf-21-4-5');
    expect(anchors('nf 1.2')[0]).toBe('rnf-1-2');
  });

  it('ranks title matches above text-only matches', () => {
    // "campanha" is in the title of rf-21 and only in the text of rf-21-4-5.
    const results = search(index, 'campanha');
    expect(results.map((r) => r.anchor)).toEqual(['rf-21', 'rf-21-4-5']);
  });

  it('returns a snippet around the first match, with the matched word marked', () => {
    const [result] = search(index, 'esquecimento');
    expect(result.snippet).toEqual([
      { text: 'Garantir o direito ao ', match: false },
      { text: 'esquecimento', match: true },
      { text: ' e tratar a religião como dado sensível.', match: false },
    ]);
  });

  it('limits the number of results', () => {
    expect(search(index, 'a', { limit: 2 })).toHaveLength(2);
  });
});

describe('normalize', () => {
  it('lowercases and strips diacritics', () => {
    expect(normalize('Ação PÁGINA')).toBe('acao pagina');
  });
});

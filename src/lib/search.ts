import { flattenSections, type Requirement, type Section } from './model';

export type SearchEntry = {
  anchor: string;
  code: string;
  title: string;
  /** Title of the top-level requirement (RF/NF) this entry belongs to. */
  parentTitle: string;
  text: string;
  /** Normalized "code title text", searched by every query word. */
  haystack: string;
  normalizedTitle: string;
  normalizedNumber: string;
};

export type SnippetPart = { text: string; match: boolean };
export type SearchResult = Pick<SearchEntry, 'anchor' | 'code' | 'title' | 'parentTitle'> & {
  snippet: SnippetPart[];
};

const MARKS = /\p{Mn}/gu;

/** Lowercase, without diacritics ("Ação" -> "acao"). Keeps length per character for snippet mapping. */
export function normalize(value: string): string {
  return [...value].map(normalizeChar).join('').trim().replace(/\s+/g, ' ');
}

function normalizeChar(char: string): string {
  return char.normalize('NFD').replace(MARKS, '').toLowerCase();
}

function entry(code: string, anchor: string, title: string, parentTitle: string, text: string): SearchEntry {
  return {
    anchor,
    code,
    title,
    parentTitle,
    text,
    haystack: normalize(`${code} ${title} ${text}`),
    normalizedTitle: normalize(title),
    normalizedNumber: code.split(' ')[1],
  };
}

export function buildSearchIndex(requirements: Requirement[]): SearchEntry[] {
  return requirements.flatMap((r) => [
    entry(r.code, r.anchor, r.title, r.title, r.text),
    ...flattenSections(r.sections).map((s: Section) => entry(s.code, s.anchor, s.title, r.title, s.text)),
  ]);
}

const SNIPPET_RADIUS = 70;

function snippet(text: string, words: string[]): SnippetPart[] {
  // Map every normalized character back to its position in the original text.
  const chars = [...text];
  let normalized = '';
  const origin: number[] = [];
  chars.forEach((char, i) => {
    for (const c of normalizeChar(char)) {
      normalized += c;
      origin.push(i);
    }
  });

  let best: { start: number; end: number } | null = null;
  for (const word of words) {
    const at = normalized.indexOf(word);
    if (at !== -1 && (!best || at < best.start)) best = { start: at, end: at + word.length };
  }
  if (!best) {
    const head = chars.slice(0, SNIPPET_RADIUS * 2).join('');
    return head ? [{ text: chars.length > SNIPPET_RADIUS * 2 ? `${head}…` : head, match: false }] : [];
  }

  const start = origin[best.start];
  const end = origin[best.end - 1] + 1;
  const from = Math.max(0, start - SNIPPET_RADIUS);
  const to = Math.min(chars.length, end + SNIPPET_RADIUS);
  const parts: SnippetPart[] = [
    { text: (from > 0 ? '…' : '') + chars.slice(from, start).join(''), match: false },
    { text: chars.slice(start, end).join(''), match: true },
    { text: chars.slice(end, to).join('') + (to < chars.length ? '…' : ''), match: false },
  ];
  return parts.filter((p) => p.text);
}

/** Full-text search: every query word must appear (accent- and case-insensitive); code > title > text. */
export function search(index: SearchEntry[], query: string, { limit = 30 } = {}): SearchResult[] {
  const q = normalize(query);
  if (!q) return [];
  const words = q.split(' ');
  const number = q.replace(/^(rf|nf|requisito)\s*/, '');

  const scored = index
    .map((e, position) => {
      if (!words.every((w) => e.haystack.includes(w))) return null;
      let score = 1;
      if (e.normalizedNumber === number) score = 100;
      else if (words.every((w) => e.normalizedTitle.includes(w))) score = 10;
      return { e, score, position };
    })
    .filter((x): x is { e: SearchEntry; score: number; position: number } => x !== null)
    .sort((a, b) => b.score - a.score || a.position - b.position)
    .slice(0, limit);

  return scored.map(({ e }) => ({
    anchor: e.anchor,
    code: e.code,
    title: e.title,
    parentTitle: e.parentTitle,
    snippet: snippet(e.text, words),
  }));
}

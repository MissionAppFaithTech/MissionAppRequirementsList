export type RequirementKind = 'rf' | 'nf';

const PREFIX: Record<RequirementKind, { code: string; anchor: string }> = {
  rf: { code: 'RF', anchor: 'rf' },
  nf: { code: 'NF', anchor: 'rnf' },
};

/** "RF" + "21.4.5" -> "RF 21.4.5" */
export function codeFor(kind: RequirementKind, number: string): string {
  return `${PREFIX[kind].code} ${number}`;
}

/** "rf" + "21.4.5" -> "rf-21-4-5"; "nf" + "1.5" -> "rnf-1-5" (the legacy site's anchor scheme). */
export function anchorFor(kind: RequirementKind, number: string): string {
  return `${PREFIX[kind].anchor}-${number.split('.').join('-')}`;
}

/** "21.4.5 Página da Persona" -> { number: "21.4.5", title: "Página da Persona" } */
export function parseHeading(text: string): { number: string; title: string } | null {
  const match = text.trim().match(/^(\d+(?:\.\d+)+)\s+(.+)$/);
  return match ? { number: match[1], title: match[2].trim() } : null;
}

export type Reference = { text: string; kind: RequirementKind; number: string; index: number };

/** Citations such as "RF 13.8", "NF 1.5" and "Requisito 18.4" (a bare "Requisito" means a functional one). */
const REFERENCE = /\b(RF|NF|Requisito)\s+(\d+(?:\.\d+)*)/g;

export function findReferences(text: string): Reference[] {
  return [...text.matchAll(REFERENCE)].map((m) => ({
    text: m[0],
    kind: m[1] === 'NF' ? 'nf' : 'rf',
    number: m[2],
    index: m.index ?? 0,
  }));
}

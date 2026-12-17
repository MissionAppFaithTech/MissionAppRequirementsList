import type { RequirementKind } from './anchors';

export type Section = {
  code: string;
  number: string;
  anchor: string;
  title: string;
  /** Heading depth in the Markdown (2 = sub-item, 3 = sub-sub-item, ...). */
  depth: number;
  /** Plain text of this sub-item's own body (not its children), for search. */
  text: string;
  children: Section[];
};

export type Requirement = {
  kind: RequirementKind;
  number: number;
  code: string;
  anchor: string;
  title: string;
  /** Plain text before the first sub-item. */
  text: string;
  /** The Markdown body, rendered by the page. */
  markdown: string;
  sections: Section[];
};

export function flattenSections(sections: Section[]): Section[] {
  return sections.flatMap((s) => [s, ...flattenSections(s.children)]);
}

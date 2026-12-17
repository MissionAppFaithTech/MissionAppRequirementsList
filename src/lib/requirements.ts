import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { toString } from 'mdast-util-to-string';
import type { Heading, RootContent } from 'mdast';
import { anchorFor, codeFor, findReferences, parseHeading, type RequirementKind } from './anchors';
import { flattenSections, type Requirement, type Section } from './model';

export { flattenSections, type Requirement, type Section } from './model';

export class UnknownReferenceError extends Error {
  constructor(public readonly references: { file: string; reference: string }[]) {
    super(
      `Citação de requisito inexistente: ${references.map((r) => `${r.reference} (${r.file})`).join(', ')}`,
    );
    this.name = 'UnknownReferenceError';
  }
}

const parser = unified().use(remarkParse).use(remarkGfm);

/** Plain text of a block, with a space between block-level children (list items, paragraphs, cells). */
function plainText(node: RootContent): string {
  if ('children' in node && node.type !== 'paragraph' && node.type !== 'heading') {
    return (node.children as RootContent[]).map(plainText).join(' ');
  }
  return toString(node);
}

function loadFile(kind: RequirementKind, file: string): Requirement {
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  const number = Number(data.number);
  const tree = parser.parse(content);

  const intro: RootContent[] = [];
  const roots: Section[] = [];
  const stack: Section[] = [];
  let current: { section: Section; body: RootContent[] } | null = null;
  const flush = () => {
    if (current) current.section.text = current.body.map(plainText).join(' ').replace(/\s+/g, ' ').trim();
  };

  for (const node of tree.children) {
    const parsed = node.type === 'heading' ? parseHeading(toString(node)) : null;
    if (node.type === 'heading' && parsed) {
      flush();
      const depth = (node as Heading).depth;
      const section: Section = {
        code: codeFor(kind, parsed.number),
        number: parsed.number,
        anchor: anchorFor(kind, parsed.number),
        title: parsed.title,
        depth,
        text: '',
        children: [],
      };
      while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
      (stack.length ? stack[stack.length - 1].children : roots).push(section);
      stack.push(section);
      current = { section, body: [] };
    } else if (current) {
      current.body.push(node);
    } else {
      intro.push(node);
    }
  }
  flush();

  return {
    kind,
    number,
    code: codeFor(kind, String(number)),
    anchor: anchorFor(kind, String(number)),
    title: String(data.title),
    text: intro.map(plainText).join(' ').replace(/\s+/g, ' ').trim(),
    markdown: content,
    sections: roots,
  };
}

/** Reads content/rf/*.md and content/nf/*.md, functional first, and checks every citation resolves. */
export function loadRequirements(contentDir: string): Requirement[] {
  const requirements = (['rf', 'nf'] as const).flatMap((kind) => {
    const dir = path.join(contentDir, kind);
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => loadFile(kind, path.join(dir, f)))
      .sort((a, b) => a.number - b.number);
  });

  const anchors = new Set(
    requirements.flatMap((r) => [r.anchor, ...flattenSections(r.sections).map((s) => s.anchor)]),
  );
  const unknown = requirements.flatMap((r) =>
    findReferences(r.markdown)
      .filter((ref) => !anchors.has(anchorFor(ref.kind, ref.number)))
      .map((ref) => ({ file: `${r.kind}/${String(r.number).padStart(2, '0')}.md`, reference: ref.text })),
  );
  if (unknown.length) throw new UnknownReferenceError(unknown);

  return requirements;
}

import fs from 'node:fs';
import path from 'node:path';
import { Fragment, type ComponentProps } from 'react';
import { imageSize } from 'image-size';
import { jsx, jsxs } from 'react/jsx-runtime';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import { visit, SKIP } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';
import type { Heading, Link, Root, Text } from 'mdast';
import { anchorFor, codeFor, findReferences, parseHeading, type RequirementKind } from './anchors';
import SectionHeading from '@/components/SectionHeading';
import Figure from '@/components/Figure';

/** Gives every numbered heading the anchor/code the loader computed, so links and search land on it. */
function remarkSectionHeadings(kind: RequirementKind) {
  return () => (tree: Root) => {
    visit(tree, 'heading', (node: Heading) => {
      const parsed = parseHeading(toString(node));
      if (!parsed) return;
      node.data = {
        ...node.data,
        hProperties: {
          id: anchorFor(kind, parsed.number),
          'data-code': codeFor(kind, parsed.number),
          'data-title': parsed.title,
        },
      };
    });
  };
}

/** Turns "RF 13.8", "NF 1.5" and "Requisito 18.4" in text into links to their anchors. */
function remarkReferenceLinks() {
  return (tree: Root) => {
    visit(tree, 'text', (node: Text, index, parent) => {
      if (!parent || index === undefined || parent.type === 'link') return;
      const refs = findReferences(node.value);
      if (!refs.length) return;
      const parts: (Text | Link)[] = [];
      let cursor = 0;
      for (const ref of refs) {
        if (ref.index > cursor) parts.push({ type: 'text', value: node.value.slice(cursor, ref.index) });
        parts.push({
          type: 'link',
          url: `#${anchorFor(ref.kind, ref.number)}`,
          data: { hProperties: { 'data-reference': 'true' } },
          children: [{ type: 'text', value: ref.text }],
        });
        cursor = ref.index + ref.text.length;
      }
      if (cursor < node.value.length) parts.push({ type: 'text', value: node.value.slice(cursor) });
      parent.children.splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });
  };
}

/** Intrinsic size of a public/ image, so the page reserves its space and anchors do not drift while it loads. */
function dimensions(src: string): { width: number; height: number } {
  const file = path.join(process.cwd(), 'public', decodeURIComponent(src));
  const { width, height } = imageSize(fs.readFileSync(file));
  if (!width || !height) throw new Error(`Imagem sem dimensões: ${src}`);
  return { width, height };
}

const HEADING_SHIFT = 2; // "##" in content -> <h4> under the page's h1 / h2 group / h3 requirement.

function heading(level: number) {
  const tag = `h${Math.min(6, level + HEADING_SHIFT)}` as 'h4' | 'h5' | 'h6';
  return function MarkdownHeading(props: ComponentProps<'h4'> & { 'data-code'?: string; 'data-title'?: string }) {
    const { id, children } = props;
    const code = props['data-code'];
    const title = props['data-title'];
    if (!id || !code || !title) return jsx(tag, { children });
    return <SectionHeading as={tag} id={id} code={code} title={title} />;
  };
}

export function renderMarkdown(markdown: string, kind: RequirementKind) {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkSectionHeadings(kind))
    .use(remarkReferenceLinks)
    .use(remarkRehype);
  const hast = processor.runSync(processor.parse(markdown));
  return toJsxRuntime(hast, {
    Fragment,
    jsx,
    jsxs,
    components: {
      h2: heading(2),
      h3: heading(3),
      h4: heading(4),
      a: ({ href, children, ...rest }) => {
        const external = href?.startsWith('http');
        return (
          <a href={href} {...rest} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {children}
          </a>
        );
      },
      img: ({ src, alt, title }) => (
        <Figure src={String(src)} alt={alt ?? ''} caption={title ?? ''} {...dimensions(String(src))} />
      ),
      pre: ({ children }) => (
        <pre tabIndex={0} aria-label="Bloco de código">
          {children}
        </pre>
      ),
      table: ({ children }) => (
        <table tabIndex={0} aria-label="Tabela">
          {children}
        </table>
      ),
      p: ({ children, node }) => {
        // A lone image paragraph renders as a <figure>, which cannot sit inside <p>.
        const only = node?.children.length === 1 && node.children[0].type === 'element' && node.children[0].tagName === 'img';
        return only ? <>{children}</> : <p>{children}</p>;
      },
    },
  });
}

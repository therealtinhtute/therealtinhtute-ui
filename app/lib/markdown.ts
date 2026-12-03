import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
} from '@shikijs/transformers';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { KUMO_SYNTAX_THEMES } from '@/components/ui/code-themes';
import { headingId } from './docs';
import { getHighlighter } from './highlight';

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/**
 * Adds `id` anchors to `h2`/`h3` headings so the docs table of contents can
 * link to them. Uses the same `headingId` as `lib/docs.ts` — no `rehype-slug`
 * dependency, and both sides cannot drift.
 */
function rehypeHeadingIds() {
  return (tree: HastNode) => {
    for (const node of tree.children ?? []) {
      if (node.type !== 'element' || !/^h[23]$/.test(node.tagName ?? '')) continue;
      const text = (node.children ?? [])
        .map((child) => child.value ?? '')
        .join('')
        .trim();
      if (!text) continue;
      node.properties = { ...node.properties, id: headingId(text) };
    }
  };
}

function rehypeScrollableTables() {
  function wrapTables(node: HastNode) {
    node.children = node.children?.map((child) => {
      if (child.type === 'element' && child.tagName === 'table') {
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['docs-table-scroll'], tabIndex: 0 },
          children: [child],
        };
      }
      wrapTables(child);
      return child;
    });
  }

  return wrapTables;
}

function classList(value: unknown): string[] {
  if (Array.isArray(value))
    return value.filter((entry): entry is string => typeof entry === 'string');
  return typeof value === 'string' ? value.split(/\s+/) : [];
}

function rehypeCopyableCodeBlocks() {
  function wrapCodeBlocks(node: HastNode) {
    node.children = node.children?.map((child) => {
      if (
        child.type === 'element' &&
        child.tagName === 'pre' &&
        classList(child.properties?.className ?? child.properties?.class).includes('shiki')
      ) {
        const properties = child.properties ?? {};
        const language =
          typeof properties.dataLanguage === 'string'
            ? properties.dataLanguage
            : typeof properties['data-language'] === 'string'
              ? properties['data-language']
              : 'code';
        const shell = ['bash', 'shellscript', 'sh'].includes(language);
        const style = typeof properties.style === 'string' ? properties.style : '';
        const lightBackground = /(?:^|;)\s*--shiki-light-bg\s*:\s*([^;]+)/.exec(style)?.[1];
        const darkBackground = /(?:^|;)\s*--shiki-dark-bg\s*:\s*([^;]+)/.exec(style)?.[1];
        const inheritedStyle = [
          lightBackground ? `--shiki-light-bg:${lightBackground.trim()}` : undefined,
          darkBackground ? `--shiki-dark-bg:${darkBackground.trim()}` : undefined,
        ]
          .filter(Boolean)
          .join(';');
        return {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['docs-codeblock'],
            dataLanguage: language,
            ...(inheritedStyle ? { style: inheritedStyle } : {}),
            ...(shell ? { dataWrapMobile: 'true' } : {}),
          },
          children: [
            {
              type: 'element',
              tagName: 'div',
              properties: { className: ['docs-codeblock-header'] },
              children: [
                {
                  type: 'element',
                  tagName: 'span',
                  properties: { className: ['docs-codeblock-language'] },
                  children: [{ type: 'text', value: language }],
                },
                {
                  type: 'element',
                  tagName: 'button',
                  properties: {
                    type: 'button',
                    className: ['docs-code-copy'],
                    ariaLabel: 'Copy code block',
                  },
                  children: [{ type: 'text', value: 'Copy' }],
                },
              ],
            },
            child,
          ],
        };
      }
      wrapCodeBlocks(child);
      return child;
    });
  }

  return wrapCodeBlocks;
}

/**
 * Server-side Markdown → HTML pipeline for docs content.
 *
 * `remark-parse` → `remark-rehype` → Shiki (mono dual themes via the
 * shared highlighter singleton, `defaultColor: false` so `code.css`
 * drives token colors) → `rehype-stringify`.
 *
 * Features:
 * - Fenced code blocks with the docs annotation transformers:
 *   `[!code highlight]`, `[!code ++]` / `[!code --]`, `[!code focus]`,
 *   `[!code error|warning|info]`
 * - Inline code highlighting via the trailing-curly-colon marker:
 *   `` `npx shadcn add x{:bash}` ``
 *
 * The output is rendered with `dangerouslySetInnerHTML` inside a
 * `.mono-prose` wrapper (see `app/docs/docs.css`).
 */
export async function renderMarkdown(markdown: string): Promise<string> {
  // The rehype plugin types its parameter as `HighlighterGeneric<any, any>`;
  // a core highlighter (langs loaded dynamically) is not directly
  // assignable due to generic variance, so widen at this boundary.
  const highlighter = (await getHighlighter()) as unknown as Parameters<
    typeof rehypeShikiFromHighlighter
  >[0];
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeHeadingIds)
    .use(rehypeScrollableTables)
    .use(rehypeShikiFromHighlighter, highlighter, {
      themes: KUMO_SYNTAX_THEMES,
      defaultColor: false,
      inline: 'tailing-curly-colon',
      transformers: [
        {
          name: 'docs-codeblock-language',
          pre(node) {
            if (typeof this.options.lang === 'string') {
              node.properties = { ...node.properties, dataLanguage: this.options.lang };
            }
          },
        },
        transformerNotationDiff(),
        transformerNotationHighlight(),
        transformerNotationFocus(),
        transformerNotationErrorLevel(),
      ],
    })
    .use(rehypeCopyableCodeBlocks)
    .use(rehypeStringify)
    .process(markdown);
  return String(file);
}

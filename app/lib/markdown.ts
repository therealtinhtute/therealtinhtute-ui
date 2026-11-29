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
        transformerNotationDiff(),
        transformerNotationHighlight(),
        transformerNotationFocus(),
        transformerNotationErrorLevel(),
      ],
    })
    .use(rehypeStringify)
    .process(markdown);
  return String(file);
}

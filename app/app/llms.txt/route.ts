import { getCatalog, SHOWROOM_ORIGIN } from '@/lib/agent-catalog';
import { CATALOG_PATH } from '@/lib/agent-catalog-model';
import { getDocs } from '@/lib/docs';

export const dynamic = 'force-static';

export function GET() {
  const markdown = [
    '# mono UI',
    '> A shadcn registry and showroom for React and Tailwind CSS components.',
    '## Documentation\n\n' +
      getDocs()
        .map(
          ({ title, href, description }) =>
            `- [${title}](${SHOWROOM_ORIGIN}${href}): ${description}`,
        )
        .join('\n'),
    '## Components\n\n' +
      getCatalog()
        .map(
          ({ title, links, description }) =>
            `- [${title}](${links.demo})${description ? ': ' + description : ''}`,
        )
        .join('\n'),
    [
      '## Agent resources\n',
      `- [Full component reference](${SHOWROOM_ORIGIN}/llms-full.txt): Install commands, props, and usage examples where available.`,
      `- [Agent catalog](${SHOWROOM_ORIGIN}${CATALOG_PATH}): Structured component metadata in JSON.`,
      `- [shadcn registry](${SHOWROOM_ORIGIN}/r/registry.json): Registry index for installation.`,
    ].join('\n'),
  ].join('\n\n');

  return new Response(markdown + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

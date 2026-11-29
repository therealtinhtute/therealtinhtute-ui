import { getCatalog } from '@/lib/agent-catalog';
import { agentContext } from '@/lib/agent-catalog-model';

export const dynamic = 'force-static';

export function GET() {
  const markdown = getCatalog().map(agentContext).join('\n\n---\n\n');

  return new Response(markdown + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

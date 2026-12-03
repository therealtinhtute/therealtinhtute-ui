import { getCatalogItem, readDemoSource } from '@/lib/agent-catalog';
import type { DemoCodePayload } from '@/lib/agent-catalog-model';
import { highlightCode } from '@/lib/highlight';
import { GROUPS } from '@/lib/showroom-groups';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return GROUPS.flatMap((group) => group.items.map(([slug]) => ({ slug })));
}

export async function GET(_request: Request, ctx: RouteContext<'/demo-code/[slug]'>) {
  const { slug } = await ctx.params;
  const source = readDemoSource(slug);
  const item = source ? getCatalogItem(slug) : null;
  if (!source || !item) {
    return Response.json({ error: 'Unknown component' }, { status: 404 });
  }

  const html = await highlightCode(source, 'tsx');
  const payload: DemoCodePayload = { source, html, item };
  return Response.json(payload);
}

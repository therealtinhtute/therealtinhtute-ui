'use client';

import { Badge } from '@/components/ui/badge';

export const notes =
  'Compact status label for categorizing content. Pick `variant` by semantics — `success`/`warning`/`error` for states, `primary` for neutral emphasis.';

export function Demo() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        <Badge variant="success" appearance="soft">
          Live
        </Badge>
        <Badge variant="secondary" appearance="soft">
          Draft
        </Badge>
        <Badge variant="info" appearance="soft">
          Beta
        </Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge variant="primary">Primary</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning" appearance="soft">Warning</Badge>
        <Badge variant="error">Error</Badge>
      </div>
    </div>
  );
}

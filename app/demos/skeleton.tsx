'use client';

import { StatusPreview } from '@/components/status-preview';
import { Skeleton } from '@/components/ui/skeleton';

export const notes =
  'A stable avatar and text placeholder. Set approximate line widths and replace the whole placeholder once loaded. Reduced motion disables pulsing.';

export function Demo() {
  return (
    <StatusPreview>
      <div className="grid w-full max-w-xs gap-8">
        <Skeleton />
        <Skeleton avatar={false} lines={[100, 75, 90, 50]} label="Loading description" />
      </div>
    </StatusPreview>
  );
}

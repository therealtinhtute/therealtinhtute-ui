'use client';

import { StatusPreview } from '@/components/status-preview';
import { DotMatrix } from '@/components/ui/dot-matrix';

export const notes =
  'Six independently implemented 5×5 phase patterns for a thinking state. CSS-only; reduced motion freezes every dot.';

export function Demo() {
  return (
    <StatusPreview>
      <div className="grid grid-cols-3 gap-8">
        {(['ripple', 'sweep', 'diagonal', 'orbit', 'typing', 'scatter'] as const).map((pattern) => (
          <div key={pattern} className="grid justify-items-center gap-3">
            <DotMatrix pattern={pattern} label={`Thinking: ${pattern}`} />
            <span className="text-xs text-kumo-subtle">{pattern}</span>
          </div>
        ))}
      </div>
    </StatusPreview>
  );
}

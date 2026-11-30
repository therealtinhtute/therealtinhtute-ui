'use client';

import { StatusPreview } from '@/components/status-preview';
import { BoatLoader } from '@/components/ui/boat-loader';

export const notes =
  'Three original boat illustrations share one accessible loader API. Choose sail, cargo or paper; existing Button and Loader remain unchanged.';

export function Demo() {
  return (
    <StatusPreview>
      <div className="flex flex-wrap gap-8">
        {(['sail', 'cargo', 'paper'] as const).map((kind) => (
          <div key={kind} className="grid justify-items-center gap-2">
            <BoatLoader kind={kind} label={`Loading: ${kind}`} />
            <span className="text-xs text-kumo-subtle">{kind}</span>
          </div>
        ))}
      </div>
    </StatusPreview>
  );
}

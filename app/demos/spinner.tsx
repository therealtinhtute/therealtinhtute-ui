'use client';

import { StatusPreview } from '@/components/status-preview';
import { Spinner } from '@/components/ui/spinner';

export const notes =
  'A compact ring that inherits text color. Reduced motion displays a static arc. Supply a translated label; hide the spinner from assistive tech when adjacent text already names the loading state.';

export function Demo() {
  return (
    <StatusPreview>
      <div className="flex items-center gap-6 text-kumo-default">
        <Spinner />
        <span className="inline-flex items-center gap-2 text-sm">
          <Spinner aria-hidden="true" />
          Saving changes…
        </span>
        <span className="text-kumo-brand">
          <Spinner label="Connecting" />
        </span>
      </div>
    </StatusPreview>
  );
}

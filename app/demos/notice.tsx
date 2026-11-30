'use client';

import { Notice } from '@/components/ui/notice';

export const notes =
  'Quiet, local feedback with a first-line-aligned dot. Errors announce as alerts; other messages use status. Use Banner for page-wide announcements.';

export function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Notice tone="success" title="Saved.">
        Your changes are live.
      </Notice>
      <Notice tone="warning" title="Trial ends in 3 days.">
        Add a card to keep going.
      </Notice>
      <Notice tone="error" title="Payment failed.">
        Check the card and try again.
      </Notice>
    </div>
  );
}

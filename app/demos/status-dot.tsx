'use client';

import { StatusPreview } from '@/components/status-preview';
import { StatusDot } from '@/components/ui/status-dot';

export const notes =
  'Inline service states with a visible label. Pulse is opt-in; reduced motion keeps the dot still.';

export function Demo() {
  return (
    <StatusPreview>
      <div className="flex flex-wrap gap-6">
        <StatusDot pulse>Operational</StatusDot>
        <StatusDot state="waiting">Deploying</StatusDot>
        <StatusDot state="down">Down</StatusDot>
        <StatusDot state="off">Paused</StatusDot>
      </div>
    </StatusPreview>
  );
}

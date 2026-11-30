'use client';

import { StatusPreview } from '@/components/status-preview';
import { BoatLoader } from '@/components/ui/boat-loader';

export const notes =
  'An original line-art sailboat waiting state, not the licensed voxel artwork. Motion follows the theme timing and stops for reduced motion.';

export function Demo() {
  return (
    <StatusPreview>
      <div className="grid justify-items-center gap-3">
        <BoatLoader />
        <p className="text-sm text-kumo-subtle">Getting things ready…</p>
      </div>
    </StatusPreview>
  );
}

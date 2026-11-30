'use client';

import { useState, type ReactNode } from 'react';

/** Demo-only motion control; consumers own their actual loading lifecycle. */
export function StatusPreview({ children }: { children: ReactNode }) {
  const [animated, setAnimated] = useState(false);
  return (
    <div className="grid w-full gap-5">
      <label className="flex items-center gap-2 text-sm text-kumo-subtle">
        <input
          type="checkbox"
          checked={animated}
          onChange={(event) => setAnimated(event.target.checked)}
        />
        Animate preview
      </label>
      <div data-preview-motion={animated}>{children}</div>
      <style>{`[data-preview-motion="false"] *{animation-play-state:paused!important}`}</style>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { StatusPreview } from '@/components/status-preview';
import { ProgressBar } from '@/components/ui/progress-bar';

export const notes =
  'Task completion, not quota usage (use Meter for that). Omit value for indeterminate work. Numeric values are clamped to 0–100.';

export function Demo() {
  const [value, setValue] = useState(64);
  return (
    <StatusPreview>
      <div className="grid w-full max-w-sm gap-6">
        <ProgressBar label="Uploading 3 files" value={value} />
        <label className="grid gap-2 text-sm text-kumo-subtle">
          Try a completion value
          <input
            aria-label="Completion"
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
          />
        </label>
        <ProgressBar label="Preparing files" />
      </div>
    </StatusPreview>
  );
}

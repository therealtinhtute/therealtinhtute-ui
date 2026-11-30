'use client';

import { useState } from 'react';
import {
  Background,
  BACKGROUND_VARIANTS,
  type BackgroundVariant,
} from '@/components/ui/background';

export const notes =
  '17 original Canvas 2D background studies inspired by broad visual categories, not copied shaders. Motion is opt-in in this demo; the component pauses offscreen, in hidden tabs and for reduced motion. No WebGL or external dependencies. The designs.here Pro items are not included.';

export function Demo() {
  const [variant, setVariant] = useState<BackgroundVariant>('dither-wave');
  const [animated, setAnimated] = useState(false);
  return (
    <div className="grid w-full gap-5">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          Background
          <select
            className="rounded-md border border-kumo-line bg-kumo-control px-2 py-1 text-kumo-default"
            value={variant}
            onChange={(event) => setVariant(event.target.value as BackgroundVariant)}
          >
            {BACKGROUND_VARIANTS.map((name) => (
              <option key={name} value={name}>
                {name.replaceAll('-', ' ')}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={animated}
            onChange={(event) => setAnimated(event.target.checked)}
          />
          Animate
        </label>
      </div>
      <Background variant={variant} animated={animated} className="min-h-80">
        <div className="flex min-h-80 items-end p-6">
          <div className="max-w-xs rounded-lg bg-kumo-base p-4">
            <h3 className="text-lg font-semibold">A little atmosphere.</h3>
            <p className="mt-1 text-sm text-kumo-subtle">
              {variant.replaceAll('-', ' ')}. Keep the content clear; let the background move
              quietly.
            </p>
          </div>
        </div>
      </Background>
      <p className="text-sm text-kumo-subtle">Choose a study above. Each preview below is still.</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {BACKGROUND_VARIANTS.map((name) => (
          <div key={name} className="grid gap-2">
            <Background variant={name} animated={false} className="min-h-24" />
            <span className="text-xs text-kumo-subtle">{name.replaceAll('-', ' ')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

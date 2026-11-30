import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export interface SkeletonProps extends ComponentProps<'div'> {
  /** Approximate line widths, clamped to 0–100 percent. */
  lines?: number[];
  avatar?: boolean;
  label?: string;
}

/** Stable placeholder geometry; replace it with the content once loaded. */
export function Skeleton({
  lines = [60, 100, 80],
  avatar = true,
  label = 'Loading content',
  className,
  ...props
}: SkeletonProps) {
  return (
    <div {...props} role="status" aria-label={label} className={cn('flex w-full gap-3', className)}>
      {avatar && (
        <span
          aria-hidden="true"
          className="size-10 shrink-0 rounded-full bg-kumo-fill motion-safe:animate-pulse"
        />
      )}
      <div aria-hidden="true" className="grid min-w-0 flex-1 content-start gap-2.5 py-1">
        {lines.map((width, i) => (
          <span
            key={i}
            className="h-2 rounded bg-kumo-fill motion-safe:animate-pulse"
            style={{
              width: `${Number.isFinite(width) ? Math.min(100, Math.max(0, width)) : 100}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

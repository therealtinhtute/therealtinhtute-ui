import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export interface ProgressBarProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: string;
  /** 0–100; omit when the task has no measurable completion value. */
  value?: number;
  showValue?: boolean;
}

/** Task completion, distinct from Meter's measurement of a quota. */
export function ProgressBar({
  label,
  value,
  showValue = true,
  className,
  ...props
}: ProgressBarProps) {
  const progress =
    typeof value === 'number' && Number.isFinite(value)
      ? Math.min(100, Math.max(0, value))
      : undefined;
  return (
    <div className={cn('grid w-full min-w-0 gap-2', className)}>
      <div className="flex justify-between gap-4 text-sm">
        <span className="text-kumo-default">{label}</span>
        {showValue && (
          <span className="text-kumo-subtle tabular-nums">
            {progress === undefined ? 'In progress' : `${Math.round(progress)}%`}
          </span>
        )}
      </div>
      <div
        {...props}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="h-1.5 overflow-hidden rounded-full bg-kumo-recessed"
      >
        <div
          className={cn(
            'h-full rounded-full bg-kumo-brand transition-[width] duration-base ease-standard motion-reduce:transition-none',
            progress === undefined && 'motion-safe:animate-pulse',
          )}
          style={{ width: `${progress ?? 40}%` }}
        />
      </div>
    </div>
  );
}

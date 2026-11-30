import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export interface StatusDotProps extends ComponentProps<'span'> {
  /** A visible text label is required; color alone never conveys state. */
  children: React.ReactNode;
  state?: 'live' | 'waiting' | 'down' | 'off';
  /** Opt into a gentle pulse for a live service. */
  pulse?: boolean;
}

/** A quiet, inline service state with a first-class text label. */
export function StatusDot({
  state = 'live',
  pulse = false,
  children,
  className,
  ...props
}: StatusDotProps) {
  const colors = {
    live: 'bg-kumo-success',
    waiting: 'bg-kumo-warning',
    down: 'bg-kumo-danger',
    off: 'bg-kumo-fill',
  };
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-2 text-sm text-kumo-default',
        state === 'off' && 'text-kumo-subtle',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          colors[state],
          pulse && state === 'live' && 'motion-safe:animate-pulse',
        )}
      />
      {children}
    </span>
  );
}

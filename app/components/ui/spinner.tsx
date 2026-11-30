import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export interface SpinnerProps extends ComponentProps<'span'> {
  label?: string;
}

/** A current-color ring, with a static arc when reduced motion is requested. */
export function Spinner({ label = 'Loading', className, ...props }: SpinnerProps) {
  return (
    <span
      {...props}
      role="status"
      aria-label={label}
      className={cn(
        'inline-block size-4 shrink-0 rounded-full border-2 border-current/20 border-t-current motion-safe:animate-spin',
        className,
      )}
    />
  );
}

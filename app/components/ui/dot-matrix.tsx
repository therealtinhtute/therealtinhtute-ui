import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export interface DotMatrixProps extends ComponentProps<'span'> {
  pattern?: 'ripple' | 'sweep' | 'diagonal' | 'orbit' | 'typing' | 'scatter';
  label?: string;
}

/** Twenty-five dots with six phase patterns. No timer or canvas is required. */
export function DotMatrix({
  pattern = 'ripple',
  label = 'Thinking',
  className,
  ...props
}: DotMatrixProps) {
  return (
    <span
      {...props}
      role="status"
      aria-label={label}
      className={cn('inline-grid grid-cols-5 gap-1 text-kumo-brand', className)}
    >
      {Array.from({ length: 25 }, (_, i) => {
        const x = (i % 5) - 2;
        const y = Math.floor(i / 5) - 2;
        const phase = {
          ripple: Math.hypot(x, y) / 4,
          sweep: (x + 2) / 5,
          diagonal: (x + y + 4) / 9,
          orbit: (Math.atan2(y, x) + Math.PI) / (2 * Math.PI),
          typing: i / 25,
          scatter: ((i * 17) % 25) / 25,
        }[pattern];
        return (
          <span
            key={i}
            aria-hidden="true"
            className="size-1 rounded-full bg-current opacity-60 motion-safe:animate-pulse"
            style={
              {
                animationDuration: 'calc(var(--transition-duration-slow, 400ms) * 4)',
                animationDelay: `-${phase * 1.6}s`,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

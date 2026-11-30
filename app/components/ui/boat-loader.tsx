import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export interface BoatLoaderProps extends ComponentProps<'span'> {
  kind?: 'sail' | 'cargo' | 'paper';
  label?: string;
}

/** An original SVG boat illustration for a more expressive waiting state. */
export function BoatLoader({
  kind = 'sail',
  label = 'Loading',
  className,
  ...props
}: BoatLoaderProps) {
  return (
    <span
      {...props}
      role="status"
      aria-label={label}
      className={cn('inline-flex flex-col items-center gap-1 text-kumo-brand', className)}
    >
      <svg aria-hidden="true" viewBox="0 0 80 64" className="size-16 overflow-visible">
        <g
          data-boat-rock=""
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          {kind === 'sail' && (
            <>
              <path d="M39 8v36M35 12 15 38h20z" fill="currentColor" fillOpacity=".14" />
              <path d="m44 17 15 21H44z" fill="currentColor" fillOpacity=".3" />
            </>
          )}
          {kind === 'cargo' && (
            <>
              <path
                d="M18 31h13v13H18zm15 0h13v13H33zm15 0h13v13H48z"
                fill="currentColor"
                fillOpacity=".2"
              />
              <path d="M24 22h13v9H24zm32 0v9m0-12v-5" />
            </>
          )}
          {kind === 'paper' ? (
            <path
              d="m9 30 62-14-24 32-8-13-14 8zM9 30l30 5 32-19M25 43l14-8"
              fill="currentColor"
              fillOpacity=".12"
            />
          ) : (
            <path d="M10 44h60L59 55H23z" fill="currentColor" fillOpacity=".2" />
          )}
        </g>
        <path
          d="M9 59q8-4 16 0t16 0 16 0 16 0"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".35"
          strokeWidth="2"
        />
      </svg>
      <style>{`@keyframes mono-boat-rock{0%,100%{transform:rotate(-4deg) translateY(0)}50%{transform:rotate(4deg) translateY(-2px)}}[data-boat-rock]{transform-origin:40px 50px;animation:mono-boat-rock calc(var(--transition-duration-slow,400ms)*6) var(--ease-standard,ease) infinite}@media(prefers-reduced-motion:reduce){[data-boat-rock]{animation:none}}`}</style>
    </span>
  );
}

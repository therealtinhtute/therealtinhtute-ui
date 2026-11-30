import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface NoticeProps extends Omit<ComponentProps<'div'>, 'title'> {
  tone?: 'neutral' | 'success' | 'warning' | 'error';
  title?: ReactNode;
}

/** Compact feedback for a nearby action, not a page-wide banner. */
export function Notice({
  tone = 'neutral',
  title,
  children,
  className,
  role,
  ...props
}: NoticeProps) {
  const dots = {
    neutral: 'bg-kumo-fill',
    success: 'bg-kumo-success',
    warning: 'bg-kumo-warning',
    error: 'bg-kumo-danger',
  };
  return (
    <div
      {...props}
      role={role ?? (tone === 'error' ? 'alert' : 'status')}
      className={cn(
        'flex items-start gap-2.5 rounded-lg bg-kumo-recessed px-3 py-2 text-sm text-kumo-default',
        className,
      )}
    >
      <span aria-hidden="true" className="flex h-lh shrink-0 items-center">
        <span className={cn('size-1.5 rounded-full', dots[tone])} />
      </span>
      <div className="min-w-0">
        {title && (
          <>
            <strong className="font-medium text-kumo-default">{title}</strong>{' '}
          </>
        )}
        {children}
      </div>
    </div>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import { Table } from '@/components/ui/table';
import type { ComponentPropsDoc } from '@/lib/props';
import { cn } from '@/lib/utils';

const EXPANDABLE_TYPE_LENGTH = 32;
const COPY_FEEDBACK_MS = 1500;

async function writeClipboard(text: string) {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    await navigator.clipboard.writeText(text);
    return;
  }

  if (typeof document === 'undefined') throw new Error('Clipboard is unavailable');
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'absolute';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    if (!document.execCommand('copy')) throw new Error('Clipboard copy failed');
  } finally {
    document.body.removeChild(textarea);
  }
}

function PropTypeValue({ propName, type }: { propName: string; type: string }) {
  const typeId = useId();
  const typeRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(type.length > EXPANDABLE_TYPE_LENGTH);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expandable = expanded || truncated;

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current !== null) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const code = typeRef.current;
    if (!code) return;
    const measure = () => {
      if (!expanded) setTruncated(code.scrollWidth > code.clientWidth + 1);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(code);
    return () => observer.disconnect();
  }, [expanded, type]);

  const scheduleReset = () => {
    if (resetTimeoutRef.current !== null) clearTimeout(resetTimeoutRef.current);
    resetTimeoutRef.current = setTimeout(() => {
      setCopyState('idle');
      resetTimeoutRef.current = null;
    }, COPY_FEEDBACK_MS);
  };

  const copyType = async () => {
    try {
      await writeClipboard(type);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    scheduleReset();
  };

  return (
    <div className="flex w-48 max-w-full items-start gap-2 sm:w-60">
      <code
        ref={typeRef}
        id={typeId}
        className={cn(
          'min-w-0 flex-1 font-mono text-xs leading-5 text-kumo-subtle',
          expanded ? 'whitespace-pre-wrap wrap-anywhere' : 'truncate',
        )}
      >
        {type}
      </code>
      <div className="flex shrink-0 items-center gap-2">
        {expandable ? (
          <button
            type="button"
            aria-controls={typeId}
            aria-expanded={expanded}
            aria-label={`${expanded ? 'Hide type' : 'Full type'} for ${propName}`}
            className="min-h-5 rounded-xs px-1 font-mono text-2xs leading-5 text-kumo-link underline underline-offset-2 outline-hidden hover:text-kumo-default focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-focus"
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? 'Hide type' : 'Full type'}
          </button>
        ) : null}
        <button
          type="button"
          aria-label={`Copy complete type for ${propName}`}
          className="min-h-5 rounded-xs px-1 font-mono text-2xs leading-5 text-kumo-link underline underline-offset-2 outline-hidden hover:text-kumo-default focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-focus"
          onClick={() => void copyType()}
        >
          {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Failed' : 'Copy'}
        </button>
        <span className="sr-only" aria-live="polite">
          {copyState === 'copied'
            ? `Copied complete type for ${propName}`
            : copyState === 'failed'
              ? `Could not copy complete type for ${propName}`
              : ''}
        </span>
      </div>
    </div>
  );
}

/**
 * Auto-generated props table for a registry component — one table per
 * exported component (e.g. `button` → `Button`, `LinkButton`,
 * `RefreshButton`). Data comes from `app/lib/props.ts`, extracted from the
 * registry source types at prerender.
 */
export function PropsTable({ docs }: { docs: ComponentPropsDoc[] }) {
  if (docs.length === 0) return null;
  return (
    <div className="grid gap-6">
      {docs.map((doc) => (
        <section key={doc.displayName} className="grid gap-2">
          <h3 className="text-base font-semibold text-kumo-default">{doc.displayName} props</h3>
          <div
            className="overflow-x-auto rounded-md ring ring-kumo-line"
            role="region"
            aria-label={`${doc.displayName} props table`}
            tabIndex={0}
          >
            <Table>
              <Table.Header variant="compact">
                <Table.Row>
                  <Table.Head>Prop</Table.Head>
                  <Table.Head>Type</Table.Head>
                  <Table.Head>Required</Table.Head>
                  <Table.Head>Default</Table.Head>
                  <Table.Head>Description</Table.Head>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {doc.props.map((prop) => (
                  <Table.Row key={prop.name}>
                    <Table.Cell>
                      <code className="font-mono text-sm text-kumo-default">{prop.name}</code>
                    </Table.Cell>
                    <Table.Cell>
                      <PropTypeValue propName={prop.name} type={prop.type} />
                    </Table.Cell>
                    <Table.Cell>
                      <span className="text-sm text-kumo-subtle">
                        {prop.required ? 'required' : '—'}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <code className="font-mono text-xs text-kumo-subtle">
                        {prop.defaultValue ?? '—'}
                      </code>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="text-sm text-kumo-subtle">{prop.description || '—'}</span>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </div>
          {doc.inheritsDomProps ? (
            <p className="text-xs text-kumo-subtle">
              …also accepts the underlying element&apos;s native attributes.
            </p>
          ) : null}
        </section>
      ))}
    </div>
  );
}

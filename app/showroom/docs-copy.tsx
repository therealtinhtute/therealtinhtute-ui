'use client';

import { useEffect, useRef } from 'react';

const SUCCESS_MESSAGE = 'Code copied to clipboard';
const FAILURE_MESSAGE = 'Copy failed. Select the code and copy it manually.';

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the selection-based path for denied permissions and older engines.
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.inset = '0 auto auto 0';
  textarea.style.width = '1px';
  textarea.style.height = '1px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  const selection = document.getSelection();
  const previousRange = selection?.rangeCount ? selection.getRangeAt(0) : null;
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } finally {
    textarea.remove();
    if (previousRange) {
      selection?.removeAllRanges();
      selection?.addRange(previousRange);
    }
  }
  if (!copied) throw new Error('Clipboard copy failed');
}

/**
 * Delegated clipboard behavior for server-rendered Markdown code blocks.
 * The buttons are emitted by the docs Markdown pipeline; this client boundary
 * only wires their activation and owns the shared live region.
 */
export function DocsCopy() {
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const resetTimers = new WeakMap<HTMLButtonElement, number>();
    let announceTimer: number | undefined;

    function announce(message: string) {
      const status = statusRef.current;
      if (!status) return;
      status.textContent = '';
      window.clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => {
        status.textContent = message;
      }, 20);
    }

    function updateScrollableBlocks() {
      for (const block of document.querySelectorAll<HTMLElement>('.docs-codeblock')) {
        const pre = block.querySelector('pre');
        if (!pre) continue;
        const overflow = pre.scrollWidth - pre.clientWidth;
        const scrollable = overflow > 1;
        block.toggleAttribute('data-scrollable', scrollable);
        block.toggleAttribute('data-scrolled-end', scrollable && pre.scrollLeft >= overflow - 1);
      }
    }

    async function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>('.docs-code-copy');
      if (!button) return;
      const code = button.closest('.docs-codeblock')?.querySelector('pre')?.textContent;
      if (!code) return;

      button.disabled = true;
      try {
        await writeClipboard(code);
        button.dataset.copied = 'true';
        button.textContent = 'Copied';
        button.setAttribute('aria-label', 'Code copied');
        announce(SUCCESS_MESSAGE);
      } catch {
        button.dataset.copied = 'false';
        button.textContent = 'Retry';
        button.setAttribute('aria-label', 'Copy failed. Try again');
        announce(FAILURE_MESSAGE);
      } finally {
        button.disabled = false;
        window.clearTimeout(resetTimers.get(button));
        resetTimers.set(
          button,
          window.setTimeout(() => {
            delete button.dataset.copied;
            button.textContent = 'Copy';
            button.setAttribute('aria-label', 'Copy code block');
          }, 2000),
        );
      }
    }

    updateScrollableBlocks();
    const frame = window.requestAnimationFrame(updateScrollableBlocks);
    window.addEventListener('resize', updateScrollableBlocks);
    document.addEventListener('scroll', updateScrollableBlocks, true);
    document.addEventListener('click', onClick);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateScrollableBlocks);
      document.removeEventListener('scroll', updateScrollableBlocks, true);
      document.removeEventListener('click', onClick);
      window.clearTimeout(announceTimer);
    };
  }, []);

  return (
    <div
      ref={statusRef}
      aria-live="polite"
      aria-atomic="true"
      className="docs-copy-status sr-only"
    />
  );
}

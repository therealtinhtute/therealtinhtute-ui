'use client';

import type { ReactNode } from 'react';
import {
  PlusSignIcon as PlusIcon,
  RefreshIcon as RefreshIcon,
  Settings02Icon as SettingsIcon,
} from '@hugeicons/core-free-icons';
import { Button, LinkButton } from '@/components/ui/button';

export const notes =
  'Primary action trigger. This pilot page groups examples by variants, sizes, shapes, states, and composition so each supported prop combination has a stable labeled section; migrate other sparse demos to this pattern incrementally.';

const sections = [
  { id: 'button-demo-variants', label: 'Variants' },
  { id: 'button-demo-sizes', label: 'Sizes' },
  { id: 'button-demo-shapes', label: 'Shapes' },
  { id: 'button-demo-states', label: 'States' },
  { id: 'button-demo-composition', label: 'Composition' },
];

function ExampleSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} className="grid scroll-mt-6 gap-3">
      <div className="grid gap-1">
        <h3 className="text-sm font-medium text-kumo-default">{title}</h3>
        <p className="text-sm text-kumo-subtle">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </section>
  );
}

export function Demo() {
  return (
    <div className="grid max-w-3xl gap-8">
      <nav aria-label="Button examples" className="flex flex-wrap gap-2">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className="rounded-full px-2.5 py-1 font-mono text-xs text-kumo-subtle ring ring-kumo-line transition-colors duration-fast ease-standard hover:text-kumo-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-focus"
            onClick={() => {
              const target = document.getElementById(section.id);
              target?.scrollIntoView({ block: 'start' });
              target?.focus({ preventScroll: true });
            }}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <ExampleSection
        id="button-demo-variants"
        title="Variants"
        description="Match emphasis to consequence: primary for the main action, secondary for most controls, ghost for low-emphasis navigation, and destructive styles for irreversible work."
      >
        <Button variant="primary">Deploy worker</Button>
        <Button variant="secondary">Save draft</Button>
        <Button variant="ghost">View logs</Button>
        <Button variant="outline">Compare versions</Button>
        <Button variant="destructive">Delete worker</Button>
        <Button variant="secondary-destructive">Remove route</Button>
      </ExampleSection>

      <ExampleSection
        id="button-demo-sizes"
        title="Sizes"
        description="Use smaller sizes inside dense toolbars and tables; reserve large buttons for page-level calls to action."
      >
        <Button size="xs">Retry</Button>
        <Button size="sm">Edit route</Button>
        <Button size="base">Save configuration</Button>
        <Button variant="primary" size="lg">
          Create production worker
        </Button>
      </ExampleSection>

      <ExampleSection
        id="button-demo-shapes"
        title="Shapes"
        description="Square and circle shapes are icon-only and always require an accessible name."
      >
        <Button shape="square" icon={PlusIcon} aria-label="Add worker" />
        <Button shape="circle" icon={PlusIcon} aria-label="Add deployment" />
        <Button shape="square" variant="outline" icon={SettingsIcon} aria-label="Open settings" />
        <Button shape="circle" variant="ghost" icon={RefreshIcon} aria-label="Refresh status" />
      </ExampleSection>

      <ExampleSection
        id="button-demo-states"
        title="States"
        description="Loading adds a spinner and disables interaction; disabled buttons explain why through surrounding copy or a tooltip."
      >
        <Button variant="primary" loading>
          Deploying worker
        </Button>
        <Button disabled title="Connect a production account before deploying">
          Deploy worker
        </Button>
        <Button variant="destructive" loading>
          Deleting
        </Button>
      </ExampleSection>

      <ExampleSection
        id="button-demo-composition"
        title="Icons and links"
        description="Use icons when they clarify the action, not as decoration. LinkButton keeps navigation semantics while matching button emphasis."
      >
        <Button variant="primary" icon={PlusIcon}>
          Create worker
        </Button>
        <Button variant="secondary" icon={RefreshIcon}>
          Refresh metrics
        </Button>
        <LinkButton href="/docs#configuration" variant="outline">
          Configure registry
        </LinkButton>
      </ExampleSection>
    </div>
  );
}

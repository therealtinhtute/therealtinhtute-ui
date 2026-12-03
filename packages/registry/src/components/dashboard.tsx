/**
 * Dashboard — full-page worker operations dashboard block.
 *
 * Composes `Button`, `Badge`, `LayerCard`, and `DataTable` into a ready-made
 * app shell: top bar, responsive navigation, worker health cards, and an
 * inventory table. Ships with coherent worker-fleet sample data so it renders
 * standalone; swap the `navItems`, `stats`, `columns`, and `workers` constants
 * for real data.
 */
'use client';

import * as React from 'react';
import { type IconSvgElement as Icon } from '@hugeicons/react';
import {
  Analytics01Icon as ChartBar,
  Settings02Icon as Gear,
  PackageIcon as Package,
  DashboardSquare01Icon as SquaresFour,
  UserMultipleIcon as Users,
} from '@hugeicons/core-free-icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LayerCard } from '@/components/ui/layer-card';
import { DataTable, type DataTableColumnDef } from '@/components/data-table';

const navDescriptions = {
  Overview: 'Deployment health across production regions.',
  Workers: 'Inventory status and routing coverage for production workers.',
  Metrics: 'Error budget and invocation trends across the fleet.',
  Access: 'Team access and ownership for production deployments.',
  Settings: 'Deployment defaults, alerts, and retention policy.',
} as const;

type NavLabel = keyof typeof navDescriptions;

const navItems: { icon: Icon; label: NavLabel }[] = [
  { icon: SquaresFour, label: 'Overview' },
  { icon: Package, label: 'Workers' },
  { icon: ChartBar, label: 'Metrics' },
  { icon: Users, label: 'Access' },
  { icon: Gear, label: 'Settings' },
];

const stats = [
  {
    label: 'Running workers',
    value: '128',
    change: '+12 deployments this week',
  },
  {
    label: 'Paused workers',
    value: '14',
    change: '6 due for review',
  },
  {
    label: 'Error rate',
    value: '0.42%',
    change: '-0.18 pts since yesterday',
  },
];

interface WorkerDeployment {
  worker: string;
  region: string;
  status: string;
  invocations: string;
}

const columns: DataTableColumnDef<WorkerDeployment>[] = [
  { accessorKey: 'worker', header: 'Worker' },
  { accessorKey: 'region', header: 'Region' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'invocations', header: 'Invocations / day' },
];

const workers: WorkerDeployment[] = [
  {
    worker: 'api-gateway',
    region: 'IAD',
    status: 'Running',
    invocations: '1.24M',
  },
  {
    worker: 'image-resizer',
    region: 'SIN',
    status: 'Running',
    invocations: '842K',
  },
  {
    worker: 'billing-sync',
    region: 'FRA',
    status: 'Paused',
    invocations: '0',
  },
  {
    worker: 'webhook-relay',
    region: 'PDX',
    status: 'Error budget low',
    invocations: '96K',
  },
];

/** Renders the complete worker operations dashboard with local demo interactions. */
export function Dashboard() {
  const [activeNav, setActiveNav] = React.useState<NavLabel>('Overview');
  const [exportState, setExportState] = React.useState<'idle' | 'exporting' | 'ready'>('idle');
  const [reportDraft, setReportDraft] = React.useState(false);
  const [reportScheduled, setReportScheduled] = React.useState(false);
  const newReportButtonRef = React.useRef<HTMLButtonElement>(null);

  const exportWorkers = () => {
    setExportState('exporting');
    window.setTimeout(() => setExportState('ready'), 900);
  };

  const discardReportDraft = () => {
    newReportButtonRef.current?.focus();
    setReportDraft(false);
    setReportScheduled(false);
  };

  const renderNavButton = (item: (typeof navItems)[number], size: 'sm' | 'base' = 'base') => (
    <Button
      key={item.label}
      variant={item.label === activeNav ? 'secondary' : 'ghost'}
      size={size}
      icon={item.icon}
      className="justify-start"
      aria-current={item.label === activeNav ? 'page' : undefined}
      onClick={() => setActiveNav(item.label)}
    >
      {item.label}
    </Button>
  );

  return (
    <div className="min-h-screen min-w-0 overflow-x-hidden bg-kumo-canvas">
      <header className="border-b border-kumo-line">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="font-semibold">Fleet control</div>
          <Badge variant="success" appearance="dot">
            Production
          </Badge>
        </div>
      </header>
      <div className="flex min-w-0">
        <aside className="hidden w-64 flex-col gap-1 border-r border-kumo-line p-4 md:flex">
          {navItems.map((item) => renderNavButton(item))}
        </aside>
        <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6">
          <nav aria-label="Dashboard sections" className="flex gap-2 overflow-x-auto md:hidden">
            {navItems.map((item) => renderNavButton(item, 'sm'))}
          </nav>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Worker fleet</h1>
              <p className="text-sm text-kumo-subtle">{navDescriptions[activeNav]}</p>
            </div>
            <div className="grid gap-1">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  loading={exportState === 'exporting'}
                  onClick={exportWorkers}
                >
                  Export inventory
                </Button>
                <Button
                  ref={newReportButtonRef}
                  variant="primary"
                  aria-expanded={reportDraft}
                  onClick={() => setReportDraft(true)}
                >
                  New report
                </Button>
              </div>
              <p aria-live="polite" className="min-h-4 text-xs text-kumo-subtle">
                {exportState === 'exporting'
                  ? 'Preparing inventory export…'
                  : exportState === 'ready'
                    ? 'Export ready: worker-fleet-inventory.csv'
                    : ''}
              </p>
            </div>
          </div>
          {reportDraft ? (
            <LayerCard>
              <LayerCard.Secondary className="justify-between">
                <span>Report draft</span>
                <Badge variant="info" appearance="soft">
                  Local demo
                </Badge>
              </LayerCard.Secondary>
              <LayerCard.Primary>
                <p className="text-sm text-kumo-subtle">
                  Weekly summary of paused workers, error budget, and invocation volume. Nothing
                  leaves this browser demo.
                </p>
                {reportScheduled ? (
                  <p className="text-sm text-kumo-success">
                    Weekly report scheduled for Monday 09:00 UTC.
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="primary" onClick={() => setReportScheduled(true)}>
                    Schedule weekly report
                  </Button>
                  <Button size="sm" variant="ghost" onClick={discardReportDraft}>
                    Discard draft
                  </Button>
                </div>
              </LayerCard.Primary>
            </LayerCard>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <LayerCard key={stat.label} className="p-4">
                <p className="text-sm text-kumo-subtle">{stat.label}</p>
                <p className="text-2xl font-semibold">{stat.value}</p>
                <p className="text-sm text-kumo-subtle">{stat.change}</p>
              </LayerCard>
            ))}
          </div>
          <LayerCard>
            <LayerCard.Secondary className="justify-between gap-3">
              <span>Worker inventory</span>
              <Badge variant="warning" appearance="dot">
                14 paused
              </Badge>
            </LayerCard.Secondary>
            <LayerCard.Primary>
              <p className="text-sm text-kumo-subtle">
                Production workers ordered by operational attention.
              </p>
              <DataTable columns={columns} data={workers} />
            </LayerCard.Primary>
          </LayerCard>
        </main>
      </div>
    </div>
  );
}

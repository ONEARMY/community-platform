import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  ImageOffIcon,
  PencilIcon,
  PlusIcon,
} from 'lucide-react';
import type { ImpactMetric } from 'oa-shared';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  IMPACT_TOTAL_OPTIONS,
  ImpactMetricFormDialog,
  type ImpactMetricFormValues,
} from './ImpactMetricFormDialog';
import { useSaveSettings } from './useSaveSettings';

interface IProps {
  showImpact: boolean;
  impactMetrics: ImpactMetric[];
}

export const toMetricId = (label: string, metrics: ImpactMetric[]) => {
  const base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'metric';

  let id = base;
  for (let n = 2; metrics.some((metric) => metric.id === id); n++) {
    id = `${base}-${n}`;
  }

  return id;
};

export function ImpactSettingsPage(props: IProps) {
  const [showImpact, setShowImpact] = useState(props.showImpact);
  const [metrics, setMetrics] = useState(props.impactMetrics);
  const [editingMetric, setEditingMetric] = useState<ImpactMetric | null | undefined>(undefined);
  const { save, submitting } = useSaveSettings();

  const toggleImpact = (checked: boolean) => {
    setShowImpact(checked);
    save({ showImpact: checked });
  };

  const saveMetrics = (next: ImpactMetric[]) => {
    setMetrics(next);
    save({ impactMetrics: next });
  };

  const submitMetric = (values: ImpactMetricFormValues) => {
    saveMetrics(
      editingMetric
        ? metrics.map((metric) =>
            metric.id === editingMetric.id ? { ...metric, ...values } : metric,
          )
        : [...metrics, { ...values, id: toMetricId(values.label, metrics) }],
    );
    setEditingMetric(undefined);
  };

  const moveMetric = (index: number, offset: number) => {
    const next = [...metrics];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    saveMetrics(next);
  };

  const toggleArchived = (id: string) =>
    saveMetrics(
      metrics.map((metric) =>
        metric.id === id ? { ...metric, archived: !metric.archived || undefined } : metric,
      ),
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-lg font-semibold">Impact</h1>
        <p className="text-sm text-muted-foreground">
          Spaces can add yearly figures about their work. Choose what they can report.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Switch
          id="settings-show-impact"
          checked={showImpact}
          disabled={submitting}
          onCheckedChange={toggleImpact}
        />
        <Label htmlFor="settings-show-impact">Show impact on profiles</Label>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Metrics</h2>
          <Button size="sm" disabled={submitting} onClick={() => setEditingMetric(null)}>
            <PlusIcon />
            New metric
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">
          Profiles show metrics in this order. Archiving hides a metric and keeps its data.
        </p>

        {metrics.length === 0 ? (
          <p className="text-sm">No metrics yet. Add the first one.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Icon</TableHead>
                <TableHead>Label</TableHead>
                <TableHead>Question</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="w-0">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.map((metric, index) => (
                <TableRow
                  key={metric.id}
                  className={metric.archived ? 'text-muted-foreground' : ''}
                >
                  <TableCell>
                    {metric.iconUrl ? (
                      <img src={metric.iconUrl} alt="" className="size-8 object-contain" />
                    ) : (
                      <div className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
                        <ImageOffIcon className="size-4" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {metric.label}
                      {metric.archived && <Badge variant="muted">Archived</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs whitespace-normal">{metric.question}</TableCell>
                  <TableCell>{metric.unit}</TableCell>
                  <TableCell>
                    {IMPACT_TOTAL_OPTIONS.find((option) => option.value === metric.total)?.label}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Move ${metric.label} up`}
                        disabled={submitting || index === 0}
                        onClick={() => moveMetric(index, -1)}
                      >
                        <ArrowUpIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Move ${metric.label} down`}
                        disabled={submitting || index === metrics.length - 1}
                        onClick={() => moveMetric(index, 1)}
                      >
                        <ArrowDownIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${metric.label}`}
                        disabled={submitting}
                        onClick={() => setEditingMetric(metric)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${metric.archived ? 'Restore' : 'Archive'} ${metric.label}`}
                        disabled={submitting}
                        onClick={() => toggleArchived(metric.id)}
                      >
                        {metric.archived ? <ArchiveRestoreIcon /> : <ArchiveIcon />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <ImpactMetricFormDialog
        open={editingMetric !== undefined}
        metric={editingMetric ?? null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingMetric(undefined);
          }
        }}
        onSubmit={submitMetric}
      />
    </div>
  );
}

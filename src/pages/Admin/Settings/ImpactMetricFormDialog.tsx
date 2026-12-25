import { ImageOffIcon, XIcon } from 'lucide-react';
import type { ImpactMetric, ImpactMetricTotal } from 'oa-shared';
import { type FormEvent, useEffect, useState } from 'react';
import { ImagePickerDialog } from 'src/pages/common/ImagePicker/ImagePickerDialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type ImpactMetricFormValues = Omit<ImpactMetric, 'id' | 'archived'>;

const IMPACT_TOTAL_OPTIONS: { value: ImpactMetricTotal; label: string }[] = [
  { value: 'sum', label: 'Add up all years' },
  { value: 'latest', label: 'Show the latest year' },
];

const emptyForm = {
  label: '',
  question: '',
  unit: '',
  total: 'sum' as ImpactMetricTotal,
  iconUrl: '',
  highlight: false,
};

interface IProps {
  open: boolean;
  metric: ImpactMetric | null;
  canHighlight: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ImpactMetricFormValues) => void;
}

export function ImpactMetricFormDialog({
  open,
  metric,
  canHighlight,
  onOpenChange,
  onSubmit,
}: IProps) {
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        metric
          ? {
              label: metric.label,
              question: metric.question,
              unit: metric.unit ?? '',
              total: metric.total,
              iconUrl: metric.iconUrl ?? '',
              highlight: !!metric.highlight,
            }
          : emptyForm,
      );
    }
  }, [open, metric]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    onSubmit({
      label: form.label.trim(),
      question: form.question.trim(),
      unit: form.unit.trim() || undefined,
      total: form.total,
      iconUrl: form.iconUrl || undefined,
      highlight: form.highlight || undefined,
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{metric ? 'Edit metric' : 'New metric'}</DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-2">
              <Label htmlFor="impact-metric-label">Label</Label>
              <Input
                id="impact-metric-label"
                value={form.label}
                placeholder="Plastic recycled"
                onChange={(event) => setForm((f) => ({ ...f, label: event.target.value }))}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="impact-metric-question">Question</Label>
              <Input
                id="impact-metric-question"
                value={form.question}
                placeholder="How many kg of plastic did you recycle?"
                onChange={(event) => setForm((f) => ({ ...f, question: event.target.value }))}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="impact-metric-unit">Unit (optional)</Label>
              <Input
                id="impact-metric-unit"
                value={form.unit}
                placeholder="kg"
                onChange={(event) => setForm((f) => ({ ...f, unit: event.target.value }))}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="impact-metric-highlight" weight="normal">
                <Checkbox
                  id="impact-metric-highlight"
                  checked={form.highlight}
                  disabled={!canHighlight && !form.highlight}
                  aria-describedby="impact-metric-highlight-hint"
                  onCheckedChange={(checked) => setForm((f) => ({ ...f, highlight: checked }))}
                />
                <span className="text-sm">Highlight on profiles</span>
              </Label>
              <p id="impact-metric-highlight-hint" className="text-sm text-muted-foreground">
                {canHighlight || form.highlight
                  ? 'Shows this metric as a tile at the top of the impact section.'
                  : 'Restore this metric to highlight it.'}
              </p>
            </div>

            {form.highlight && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="impact-metric-total">Number on the tile</Label>
                <Select
                  items={IMPACT_TOTAL_OPTIONS}
                  value={form.total}
                  onValueChange={(value) =>
                    setForm((f) => ({ ...f, total: value as ImpactMetricTotal }))
                  }
                >
                  <SelectTrigger
                    id="impact-metric-total"
                    className="w-full"
                    aria-describedby="impact-metric-total-hint"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {IMPACT_TOTAL_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p id="impact-metric-total-hint" className="text-sm text-muted-foreground">
                  Add up things that build over time, like plastic recycled. Use the latest year for
                  things that change, like employees.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="impact-metric-icon">Icon (optional)</Label>
              <div className="flex items-center gap-3">
                {form.iconUrl ? (
                  <img src={form.iconUrl} alt="" className="size-10 rounded-md object-contain" />
                ) : (
                  <div className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <ImageOffIcon className="size-5" />
                  </div>
                )}
                <Button
                  id="impact-metric-icon"
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPickerOpen(true)}
                >
                  Choose icon
                </Button>
                {form.iconUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setForm((f) => ({ ...f, iconUrl: '' }))}
                  >
                    <XIcon />
                    Remove
                  </Button>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save metric</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ImagePickerDialog
        open={pickerOpen}
        path="settings/impact"
        onOpenChange={setPickerOpen}
        onSelect={(url) => setForm((f) => ({ ...f, iconUrl: url }))}
      />
    </>
  );
}

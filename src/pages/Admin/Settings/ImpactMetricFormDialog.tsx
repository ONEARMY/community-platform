import { ImageOffIcon, XIcon } from 'lucide-react';
import type { ImpactMetric, ImpactMetricTotal } from 'oa-shared';
import { type FormEvent, useEffect, useState } from 'react';
import { ImagePickerDialog } from 'src/pages/common/ImagePicker/ImagePickerDialog';
import { Button } from '@/components/ui/button';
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

export const IMPACT_TOTAL_OPTIONS: { value: ImpactMetricTotal; label: string }[] = [
  { value: 'sum', label: 'Add up all years' },
  { value: 'latest', label: 'Show the latest year' },
];

const emptyForm = {
  label: '',
  question: '',
  unit: '',
  total: 'sum' as ImpactMetricTotal,
  iconUrl: '',
};

interface IProps {
  open: boolean;
  metric: ImpactMetric | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ImpactMetricFormValues) => void;
}

export function ImpactMetricFormDialog({ open, metric, onOpenChange, onSubmit }: IProps) {
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        metric
          ? {
              label: metric.label,
              question: metric.question,
              unit: metric.unit,
              total: metric.total,
              iconUrl: metric.iconUrl ?? '',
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
      unit: form.unit.trim(),
      total: form.total,
      iconUrl: form.iconUrl || undefined,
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
              <Label htmlFor="impact-metric-unit">Unit</Label>
              <Input
                id="impact-metric-unit"
                value={form.unit}
                placeholder="kg"
                onChange={(event) => setForm((f) => ({ ...f, unit: event.target.value }))}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="impact-metric-total">Total</Label>
              <Select
                items={IMPACT_TOTAL_OPTIONS}
                value={form.total}
                onValueChange={(value) =>
                  setForm((f) => ({ ...f, total: value as ImpactMetricTotal }))
                }
              >
                <SelectTrigger id="impact-metric-total" className="w-full">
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
            </div>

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

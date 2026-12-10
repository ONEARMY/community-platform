import type { Meta, StoryObj } from '@storybook/react-vite';
import { type FormEvent, useState } from 'react';
import { Button } from '../button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../dialog';
import { Input } from '../input';
import { Label } from '../label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select';
import { Textarea } from '../textarea';

const typeOptions = [
  { value: 'questions', label: 'Questions' },
  { value: 'projects', label: 'Projects' },
  { value: 'research', label: 'Research' },
  { value: 'news', label: 'News' },
];

type Category = {
  name: string;
  type: string | null;
  description: string;
};

const emptyCategory: Category = { name: '', type: null, description: '' };

type FormDialogProps = {
  category?: Category;
  defaultOpen?: boolean;
  showErrors?: boolean;
};

function FormDialog({ category, defaultOpen = false, showErrors = false }: FormDialogProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [form, setForm] = useState(category ?? emptyCategory);
  const [submitted, setSubmitted] = useState(showErrors);
  const isEditing = !!category;
  const nameError = submitted && !form.name.trim();
  const typeError = submitted && !form.type;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (form.name.trim() && form.type) {
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>{isEditing ? 'Edit category' : 'New category'}</DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit category' : 'New category'}</DialogTitle>
            <DialogDescription>Categories help people find content on the platform.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="pattern-category-name">Name *</Label>
            <Input
              id="pattern-category-name"
              value={form.name}
              aria-invalid={nameError || undefined}
              aria-describedby={nameError ? 'pattern-category-name-error' : undefined}
              onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))}
            />
            {nameError && (
              <p id="pattern-category-name-error" className="text-sm text-destructive">
                Add a name for this category.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="pattern-category-type">Type *</Label>
            <Select
              items={typeOptions}
              value={form.type}
              onValueChange={(value) => setForm((f) => ({ ...f, type: value as string }))}
            >
              <SelectTrigger
                id="pattern-category-type"
                className="w-full"
                aria-invalid={typeError || undefined}
                aria-describedby={typeError ? 'pattern-category-type-error' : undefined}
              >
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {typeError && (
              <p id="pattern-category-type-error" className="text-sm text-destructive">
                Pick the type of content this category is for.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="pattern-category-description">Description</Label>
            <Textarea
              id="pattern-category-description"
              value={form.description}
              aria-describedby="pattern-category-description-help"
              onChange={(event) => setForm((f) => ({ ...f, description: event.target.value }))}
            />
            <p id="pattern-category-description-help" className="text-sm text-muted-foreground">
              Shown to people when they pick a category.
            </p>
          </div>

          <DialogFooter>
            <Button type="submit">{isEditing ? 'Save' : 'Create'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const meta = {
  title: 'Patterns/FormDialog',
  component: FormDialog,
  args: { defaultOpen: true },
  parameters: {
    docs: {
      description: {
        component:
          'A dialog with a short form to create or edit a record. Mirrors the admin form dialogs, such as `CategoryFormDialog` on `/admin/categories`; the tag, badge and profile type dialogs work the same way. The image picker is left out: `ImagePickerDialog` lives in `src/pages`, not in this library.',
      },
      story: { inline: false, height: '560px' },
    },
  },
} satisfies Meta<typeof FormDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};

export const Edit: Story = {
  args: {
    category: {
      name: 'Shredder',
      type: 'projects',
      description: 'Machines that cut plastic into small flakes, ready to melt and mould.',
    },
  },
};

export const Invalid: Story = {
  args: { showErrors: true },
};

export const Closed: Story = {
  args: { defaultOpen: false },
  parameters: { docs: { story: { inline: true } } },
};

export const Mobile: Story = {
  args: { showErrors: true },
  globals: { viewport: { value: 'mobile' } },
};

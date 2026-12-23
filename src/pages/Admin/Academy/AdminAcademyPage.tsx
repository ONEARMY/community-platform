import type { JSONContent } from '@tiptap/core';
import { type FormEvent, useState } from 'react';
import { useRevalidator } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { FieldRichText } from 'src/pages/News/FormFields/FieldRichText/FieldRichText';
import { academyService } from 'src/services/academyService';
import { imagePickerService } from 'src/services/imagePickerService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface IProps {
  title: string | null;
  content: JSONContent | null;
}

export function AdminAcademyPage(props: IProps) {
  const [form, setForm] = useState({
    title: props.title ?? '',
    content: props.content,
  });
  const [titleError, setTitleError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const revalidator = useRevalidator();
  const toast = useToast();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setTitleError('Title is required');
      return;
    }

    setTitleError(null);
    setSubmitting(true);

    const promise = academyService
      .update({
        title: trimmedTitle,
        content: form.content,
      })
      .finally(() => setSubmitting(false));

    toast.promise(promise, {
      loading: 'Saving Academy content...',
      success: () => {
        revalidator.revalidate();
        return 'Academy content saved';
      },
      error: (error) => error.message || 'Something went wrong',
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Academy page"
        description="Edit the new Academy page. Only beta testers and admins can see it."
      />

      <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="academy-title">Title</Label>
          <Input
            id="academy-title"
            value={form.title}
            placeholder="Welcome to the Academy"
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? 'academy-title-error' : undefined}
            onChange={(event) => {
              setTitleError(null);
              setForm((f) => ({ ...f, title: event.target.value }));
            }}
          />
          {titleError && (
            <p id="academy-title-error" className="text-sm text-destructive">
              {titleError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label id="academy-content-label">Content</Label>
          <FieldRichText
            aria-labelledby="academy-content-label"
            input={{
              name: 'content',
              value: form.content,
              onChange: (content: JSONContent) => setForm((f) => ({ ...f, content })),
              onBlur: () => {},
              onFocus: () => {},
            }}
            meta={{}}
            imageUploadHandler={(file: File) => imagePickerService.upload('academy', file)}
            placeholder="Write your Academy content..."
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={submitting}>
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}

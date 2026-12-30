import type { JSONContent } from '@tiptap/core';
import { type FormEvent, useState } from 'react';
import { Link, useRevalidator } from 'react-router';
import { UnsavedChangesDialog } from 'src/common/Form/UnsavedChangesDialog';
import { useToast } from 'src/common/Toast/useToast';
import { LastEdited } from 'src/pages/common/AdminBox/LastEdited';
import { draftToasts } from 'src/pages/common/labels';
import { FieldRichText } from 'src/pages/News/FormFields/FieldRichText/FieldRichText';
import { academyService } from 'src/services/academyService';
import type { AcademyPage } from 'src/services/academyService.server';
import { imagePickerService } from 'src/services/imagePickerService';
import { convertToSlug } from 'src/utils/slug';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { academyLabels, getPageName } from './labels';
import { UnpublishAcademyPageDialog } from './UnpublishAcademyPageDialog';

const ACADEMY_PATH = '/academy-v2/';

const hasAutomaticSlug = ({ slug, title }: AcademyPage) =>
  !title || slug.replace(/-\d+$/, '') === convertToSlug(title).replace(/-\d+$/, '');

interface IProps {
  page: AcademyPage;
  trail: string;
  isInMenu: boolean;
  hiddenBy?: string;
  subpageCount: number;
  isBeingDeleted: boolean;
}

const getStatusNote = (isDraft: boolean, isInMenu: boolean, hiddenBy?: string) => {
  if (isDraft) {
    return 'Only admins can see this page.';
  }

  if (hiddenBy) {
    return `Readers can't see it in the menu until ${hiddenBy} is published. They can open it from its address.`;
  }

  return isInMenu
    ? 'Beta testers and admins can see this page.'
    : "It's not in the menu. Beta testers and admins can open it from its address.";
};

export function AcademyPageEditor({
  page,
  trail,
  isInMenu,
  hiddenBy,
  subpageCount,
  isBeingDeleted,
}: IProps) {
  const [form, setForm] = useState({
    title: page.title,
    menuTitle: page.menuTitle ?? '',
    slug: page.isDraft && hasAutomaticSlug(page) ? '' : page.slug,
    content: page.content,
  });
  const [savedForm, setSavedForm] = useState(form);
  const [modifiedAt, setModifiedAt] = useState(page.modifiedAt);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isUnpublishing, setIsUnpublishing] = useState(false);
  const revalidator = useRevalidator();
  const toast = useToast();

  const hasChanges = JSON.stringify(form) !== JSON.stringify(savedForm);
  const canPublish = page.isDraft || hasChanges;

  const save = (isDraft: boolean) => {
    if (!isDraft && !form.title.trim()) {
      setTitleError('Add a title to publish this page');
      return;
    }

    setTitleError(null);
    setSubmitting(true);

    const promise = academyService
      .savePage(page.id, { ...form, isDraft, modifiedAt })
      .finally(() => setSubmitting(false));

    toast.promise(promise, {
      loading: isDraft ? draftToasts.saving : 'Publishing page…',
      success: ({ slug, ...saved }) => {
        setModifiedAt(saved.modifiedAt);
        const savedSlug = isDraft ? form.slug : slug;
        setSavedForm({ ...form, slug: savedSlug });
        setForm((current) =>
          current.slug === form.slug ? { ...current, slug: savedSlug } : current,
        );
        revalidator.revalidate();
        return isDraft ? draftToasts.saved : 'Page published';
      },
      error: (error) => error.message || 'Something went wrong',
    });
  };

  const unpublish = () => {
    setIsUnpublishing(false);
    setSubmitting(true);

    const promise = academyService
      .unpublishPage(page.id, modifiedAt)
      .finally(() => setSubmitting(false));

    toast.promise(promise, {
      loading: 'Unpublishing page…',
      success: (saved) => {
        setModifiedAt(saved.modifiedAt);
        revalidator.revalidate();
        return 'Page unpublished. Only admins can see it now.';
      },
      error: (error) => error.message || 'Something went wrong',
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    save(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-1 flex-col"
      aria-label="Page"
      data-cy="academy-editor"
    >
      <UnsavedChangesDialog hasChanges={hasChanges && !isBeingDeleted} />
      <UnpublishAcademyPageDialog
        isOpen={isUnpublishing}
        name={getPageName(page)}
        subpageCount={subpageCount}
        onCancel={() => setIsUnpublishing(false)}
        onConfirm={unpublish}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-muted p-4">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm text-muted-foreground" data-cy="academy-trail">
            {trail}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="min-w-0 font-semibold break-words">{getPageName(page)}</h2>
            <Badge variant={page.isDraft ? 'default' : 'success'} data-cy="academy-status">
              {page.isDraft ? academyLabels.draft : 'Published'}
            </Badge>
          </div>
          <p className="text-sm">
            {getStatusNote(page.isDraft, isInMenu, hiddenBy)}
            {hasChanges && <strong className="font-semibold"> Not saved yet.</strong>}
          </p>
          <LastEdited at={page.modifiedAt} by={page.modifiedBy} />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link to={`${ACADEMY_PATH}${page.slug}`} />}
          >
            {page.isDraft ? 'Preview' : 'View'}
          </Button>
          {page.isDraft ? (
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => save(true)}
              data-cy="draft"
            >
              Save draft
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setIsUnpublishing(true)}
              data-cy="unpublish"
            >
              {academyLabels.unpublish}
            </Button>
          )}
          <Button type="submit" disabled={submitting || !canPublish} data-cy="publish">
            {page.isDraft ? 'Publish' : 'Publish changes'}
          </Button>
        </div>
      </div>

      <div className="flex max-w-4xl flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="academy-title">Title</Label>
          <Input
            id="academy-title"
            value={form.title}
            placeholder="What is this page about?"
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? 'academy-title-error' : undefined}
            onChange={(event) => {
              setTitleError(null);
              setForm((current) => ({ ...current, title: event.target.value }));
            }}
          />
          {titleError && (
            <p id="academy-title-error" className="text-sm text-destructive">
              {titleError}
            </p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="academy-menu-title">Name in the menu</Label>
            <Input
              id="academy-menu-title"
              value={form.menuTitle}
              placeholder={form.title}
              aria-describedby="academy-menu-title-hint"
              onChange={(event) =>
                setForm((current) => ({ ...current, menuTitle: event.target.value }))
              }
            />
            <p id="academy-menu-title-hint" className="text-sm text-muted-foreground">
              Leave empty to use the title.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="academy-slug">Address</Label>
            <div className="flex items-center gap-1">
              <span
                id="academy-slug-prefix"
                className="whitespace-nowrap text-sm text-muted-foreground"
              >
                {ACADEMY_PATH}
              </span>
              <Input
                id="academy-slug"
                value={form.slug}
                placeholder={convertToSlug(form.title)}
                aria-describedby="academy-slug-prefix academy-slug-hint"
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
              />
            </div>
            <p id="academy-slug-hint" className="text-sm text-muted-foreground">
              {!page.isDraft && form.slug !== savedForm.slug
                ? 'Links to the old address will still work.'
                : 'Leave empty to make it from the title.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label id="academy-content-label">Content</Label>
          <FieldRichText
            aria-labelledby="academy-content-label"
            input={{
              name: 'content',
              value: form.content,
              onChange: (content: JSONContent) => setForm((current) => ({ ...current, content })),
              onBlur: () => {},
              onFocus: () => {},
            }}
            meta={{}}
            imageUploadHandler={(file: File) => imagePickerService.upload('academy', file)}
            placeholder="Write your page…"
          />
        </div>
      </div>
    </form>
  );
}

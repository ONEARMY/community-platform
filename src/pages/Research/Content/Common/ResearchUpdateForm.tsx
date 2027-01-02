import { FormApi } from 'node_modules/final-form/dist';
import type { ResearchItem, ResearchUpdateFormData } from 'oa-shared';
import { useMemo, useState } from 'react';
import { Form } from 'react-final-form';
import { FormWrapper } from 'src/common/Form/FormWrapper';
import { UnsavedChangesDialog } from 'src/common/Form/UnsavedChangesDialog';
import { useToast } from 'src/common/Toast/useToast';
import { logger } from 'src/logger';
import { draftToasts } from 'src/pages/common/labels';
import { errorSet } from 'src/pages/Library/Content/utils/transformLibraryErrors';
import { Button } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { FilesFields } from '../../../common/FormFields/FilesFields';
import { buttons, updateForm } from '../../labels';
import { researchService } from '../../research.service';
import { DescriptionField } from '../CreateResearch/Form/DescriptionField';
import { ResearchImagesField } from '../CreateResearch/Form/ResearchImagesField';
import { TitleField } from '../CreateResearch/Form/TitleField';
import VideoUrlField from '../CreateResearch/Form/VideoUrlField';
import { ResearchEditorOverview } from './ResearchEditorOverview';

interface IProps {
  id: number | null;
  formData: ResearchUpdateFormData | null;
  research: ResearchItem;
}

export const ResearchUpdateForm = ({ id, formData, research }: IProps) => {
  const toast = useToast();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const initialValues = useMemo<ResearchUpdateFormData>(
    () =>
      ({
        title: formData?.title || '',
        description: formData?.description || '',
        images: formData?.images || null,
        files: formData?.files || null,
        fileLink: formData?.fileLink || null,
        videoUrl: formData?.videoUrl || '',
      }) satisfies ResearchUpdateFormData,
    [formData, id],
  );

  const onSubmit = async (
    form: FormApi<ResearchUpdateFormData, Partial<ResearchUpdateFormData>>,
    formData: ResearchUpdateFormData,
    isDraft = false,
  ) => {
    const promise = researchService.upsertUpdate(research.id, id, formData, isDraft);

    toast.promise(promise, {
      loading: isDraft ? draftToasts.saving : 'Publishing research update…',
      success: (data) => {
        form.reset(formData);

        return {
          message: isDraft ? draftToasts.saved : 'Research update published!',
          actionLink: {
            href: `/research/${research.slug}#update_${data.researchUpdate.id}`,
            label: isDraft ? draftToasts.view : 'View research update',
          },
        };
      },
      error: (error) => {
        logger.error(error);
        return `Error: ${error.message}`;
      },
      duration: 10000,
    });

    await promise;

    await new Promise((resolve) => setTimeout(resolve, 1000)); // to avoid spam clicking
  };

  const handleDelete = async () => {
    if (!id) {
      return;
    }
    setShowDeleteModal(false);
    setIsDeleting(true);
    try {
      await researchService.deleteUpdate(research.id, id);
      window.location.assign('/research/' + research.slug);
    } catch (e) {
      setIsDeleting(false);
      logger.error(e.message || 'Error deleting research update');
    }
  };

  const isEdit = !!id;
  const heading = isEdit ? 'Edit your update' : 'New update';

  return (
    <>
      <Form<ResearchUpdateFormData>
        onSubmit={async (values, form) => await onSubmit(form, values, false)}
        initialValues={initialValues}
        render={({
          dirty,
          form,
          handleSubmit,
          hasValidationErrors,
          errors,
          submitFailed,
          submitting,
          values,
        }) => {
          const errorsClientSide = [errorSet(errors, updateForm)];

          const handleSubmitDraft = async () => {
            await onSubmit(form, values, true);
            form.reset(values);
          };

          const sidebar = (
            <>
              {isEdit ? (
                <Button
                  data-cy="delete"
                  onClick={(evt) => {
                    setShowDeleteModal(true);
                    evt.preventDefault();
                  }}
                  variant="destructive"
                  size="lg"
                  type="submit"
                  disabled={submitting}
                  className="self-stretch"
                >
                  Delete this update
                </Button>
              ) : null}

              {research && (
                <ResearchEditorOverview
                  research={research}
                  newUpdateTitle={isEdit ? undefined : values.title}
                  showCreateUpdateButton={isEdit}
                  showBackToResearchButton
                />
              )}
            </>
          );

          return (
            <FormWrapper
              buttonLabel={buttons.publish}
              errorsClientSide={errorsClientSide}
              handleSubmit={handleSubmit}
              handleSubmitDraft={handleSubmitDraft}
              hasValidationErrors={hasValidationErrors}
              heading={heading}
              sidebar={sidebar}
              submitFailed={submitFailed}
              submitting={submitting}
              hideSubmittingMessage={true}
              unsavedChangesDialog={<UnsavedChangesDialog hasChanges={dirty && !isDeleting} />}
            >
              <TitleField />
              <DescriptionField />
              <ResearchImagesField contentId={research.id} />
              <VideoUrlField />
              <FilesFields contentType="research" contentId={research.id} />
            </FormWrapper>
          );
        }}
      />
      <ConfirmModal
        isOpen={showDeleteModal}
        message="Delete this update? This can't be undone."
        confirmButtonText="Delete"
        handleCancel={() => setShowDeleteModal(false)}
        handleConfirm={handleDelete}
        confirmVariant="destructive"
      />
    </>
  );
};

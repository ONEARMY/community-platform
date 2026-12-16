import arrayMutators from 'final-form-arrays';
import { FormApi } from 'node_modules/final-form/dist';
import type { ProjectFormData } from 'oa-shared';
import { useMemo, useState } from 'react';
import { Form } from 'react-final-form';
import { useNavigate } from 'react-router';
import { FormWrapper } from 'src/common/Form/FormWrapper';
import { useToast } from 'src/common/Toast';
import { logger } from 'src/logger';
import { FilesFields } from 'src/pages/common/FormFields/FilesFields';
import { ImageField } from 'src/pages/common/FormFields/ImageField';
import { TagsField } from 'src/pages/common/FormFields/Tags.field';
import { draftToasts } from 'src/pages/common/labels';
import { Flex } from 'theme-ui';
import { buttons, intro } from '../../labels';
import { libraryService } from '../../library.service';
import { transformLibraryErrors } from '../utils';
import DeleteProjectButton from './DeleteProjectButton';
import { LibraryCategoryField } from './LibraryCategory.field';
import { LibraryDescriptionField } from './LibraryDescription.field';
import { LibraryDifficultyField } from './LibraryDifficulty.field';
import { LibraryPostingGuidelines } from './LibraryPostingGuidelines';
import { LibraryStepsContainerField } from './LibraryStepsContainer.field';
import { LibraryTimeField } from './LibraryTime.field';
import { LibraryTitleField } from './LibraryTitle.field';

interface LibraryFormProps {
  id: number | null;
  formData: ProjectFormData | null;
}

export const LibraryForm = ({ id, formData }: LibraryFormProps) => {
  const toast = useToast();
  const navigate = useNavigate();
  const [isSubmittingDraft, setIsSubmittingDraft] = useState(false);

  const initialValues = useMemo<ProjectFormData>(
    () =>
      ({
        title: formData?.title || '',
        description: formData?.description || '',
        category: formData?.category || null,
        tags: formData?.tags || [],
        time: formData?.time || null,
        difficultyLevel: formData?.difficultyLevel || null,
        coverImage: formData?.coverImage || null,
        files: formData?.files || null,
        fileLink: formData?.fileLink || null,
        steps: formData?.steps ?? [
          { id: null, title: '', description: '', images: [], videoUrl: null },
          { id: null, title: '', description: '', images: [], videoUrl: null },
          { id: null, title: '', description: '', images: [], videoUrl: null },
        ],
      }) satisfies ProjectFormData,
    [],
  );

  const headingText = id ? 'Edit your project' : 'Add your project';

  const onSubmit = async (
    form: FormApi<ProjectFormData, Partial<ProjectFormData>>,
    values: ProjectFormData,
    isDraft = false,
  ) => {
    try {
      const promise = libraryService.upsert(id || null, values, isDraft);

      toast.promise(promise, {
        loading: isDraft ? draftToasts.saving : 'Publishing project…',
        success: (data) => {
          form.reset(values);
          return {
            message: isDraft ? draftToasts.saved : 'Project published!',
            actionLink: {
              href: `/library/${data.project.slug}`,
              label: isDraft ? draftToasts.view : 'View project',
            },
          };
        },
        error: (error) => {
          logger.error(error);
          return `Error: ${error.message}`;
        },
        duration: 10000,
      });

      const { project } = await promise;

      await new Promise((resolve) => setTimeout(resolve, 1000)); // to avoid spam clicking

      if (!id && window.location.pathname.endsWith('/create')) {
        navigate(`/library/${project.slug}/edit`, { replace: true });
      }
    } catch (_) {
      // do nothing, error is handled by toast
    }
  };

  return (
    <Form<ProjectFormData>
      onSubmit={async (values, form) => await onSubmit(form, values, false)}
      initialValues={initialValues}
      mutators={{
        ...arrayMutators,
      }}
      enableReinitialize={true}
      render={({
        errors,
        handleSubmit,
        hasValidationErrors,
        submitFailed,
        submitting,
        values,
        form,
      }) => {
        const belowBody = (
          <Flex sx={{ flexDirection: 'column' }}>
            <LibraryStepsContainerField contentType="projects" contentId={id ?? null} />
          </Flex>
        );

        const errorsClientSide = transformLibraryErrors(errors);

        const handleSubmitDraft = async (e: React.MouseEvent) => {
          e.preventDefault();
          setIsSubmittingDraft(true);
          await onSubmit(form, values, true);
          form.reset(values);
          setIsSubmittingDraft(false);
        };

        return (
          <FormWrapper
            belowBody={belowBody}
            buttonLabel={buttons.publish}
            errorsClientSide={errorsClientSide}
            guidelines={<LibraryPostingGuidelines />}
            handleSubmit={handleSubmit}
            handleSubmitDraft={handleSubmitDraft}
            hasValidationErrors={hasValidationErrors}
            heading={headingText}
            submitFailed={submitFailed}
            submitting={submitting || isSubmittingDraft}
            hideSubmittingMessage={true}
            sidebar={<>{id && <DeleteProjectButton id={id} />}</>}
          >
            <Flex
              sx={{
                gap: 4,
                flexDirection: ['column', 'row'],
              }}
            >
              <Flex sx={{ flexDirection: 'column', gap: '1rem', flex: 1 }}>
                <LibraryTitleField />
                <LibraryDescriptionField />
                <LibraryCategoryField />
                <ImageField
                  title={intro.coverImage.title}
                  contentType="projects"
                  contentId={id ?? null}
                />
                <LibraryTimeField />
                <LibraryDifficultyField />
                <TagsField title={intro.tags.title} />
                <FilesFields contentType="projects" contentId={id ?? null} />
              </Flex>
            </Flex>
          </FormWrapper>
        );
      }}
    />
  );
};

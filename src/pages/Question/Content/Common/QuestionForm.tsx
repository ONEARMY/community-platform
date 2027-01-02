import { FormApi } from 'node_modules/final-form/dist';
import type { QuestionFormData } from 'oa-shared';
import { useMemo, useState } from 'react';
import { Field, Form } from 'react-final-form';
import { useNavigate } from 'react-router';
import { FormWrapper } from 'src/common/Form/FormWrapper';
import type { MainFormAction } from 'src/common/Form/types';
import { UnsavedChangesDialog } from 'src/common/Form/UnsavedChangesDialog';
import { useToast } from 'src/common/Toast';
import { logger } from 'src/logger';
import { CategoryField, TagsField, TitleField } from 'src/pages/common/FormFields';
import { draftToasts } from 'src/pages/common/labels';
import { errorSet } from 'src/pages/Library/Content/utils/transformLibraryErrors';
import { QuestionPostingGuidelines } from 'src/pages/Question/Content/Common';
import {
  QuestionDescriptionField,
  QuestionImagesField,
} from 'src/pages/Question/Content/Common/FormFields';
import { fields, headings } from 'src/pages/Question/labels';
import { questionService } from 'src/services/questionService';
import { composeValidators, endsWithQuestionMark, minValue, required } from 'src/utils/validators';
import { Button } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { QUESTION_MAX_IMAGES, QUESTION_MIN_TITLE_LENGTH } from '../../constants';

const buttons = {
  create: 'Publish',
  deletion: {
    text: 'Delete this question',
    confirm: 'Delete',
    message: "Delete this question? This can't be undone.",
  },
  draft: { create: 'Save as draft', update: 'Save to draft' },
  edit: 'Update',
};

interface IProps {
  'data-testid'?: string;
  id: number | null;
  formData: QuestionFormData | null;
  formAction: MainFormAction;
}

export const QuestionForm = (props: IProps) => {
  const toast = useToast();
  const navigate = useNavigate();
  const [isSubmittingDraft, setIsSubmittingDraft] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const id = props?.id || null;
  const isEdit = props.formAction === 'edit';

  const handleDelete = async () => {
    if (!id) {
      return;
    }
    setShowDeleteModal(false);
    setIsDeleting(true);
    try {
      await questionService.deleteQuestion(id);
      window.location.assign('/questions');
    } catch (e) {
      setIsDeleting(false);
      logger.error(e.message || 'Error deleting question');
    }
  };

  const initialValues = useMemo<QuestionFormData>(
    () =>
      ({
        title: props.formData?.title || '',
        description: props.formData?.description || '',
        category: props.formData?.category || null,
        images: props.formData?.images || [],
        tags: props.formData?.tags || null,
        isDraft: props.formData?.isDraft || null,
        website: '',
      }) satisfies QuestionFormData,
    [],
  );

  const onSubmit = async (
    form: FormApi<QuestionFormData, Partial<QuestionFormData>>,
    values: QuestionFormData,
    isDraft: boolean = false,
  ) => {
    const promise = questionService.upsert(id, {
      title: values.title!,
      description: values.description!,
      tags: values.tags || null,
      category: values.category || null,
      images: values.images || null,
      isDraft: isDraft,
      website: values.website,
    });

    toast.promise(promise, {
      loading: isDraft ? draftToasts.saving : 'Publishing question…',
      success: (data) => {
        form.reset(values);
        return {
          message: isDraft ? draftToasts.saved : 'Question published!',
          actionLink: {
            href: `/questions/${data.slug}`,
            label: isDraft ? draftToasts.view : 'View question',
          },
        };
      },
      error: (error) => {
        logger.error(error);
        return `Error: ${error.message}`;
      },
      duration: 10000,
    });

    const question = await promise;

    await new Promise((resolve) => setTimeout(resolve, 1000)); // to avoid spam clicking

    if (!id && window.location.pathname.endsWith('/create')) {
      navigate(`/questions/${question.slug}/edit`, { replace: true });
    }
  };

  return (
    <>
      <Form<QuestionFormData>
        data-testid={props['data-testid']}
        onSubmit={async (values, form) => await onSubmit(form, values, false)}
        initialValues={initialValues}
        render={({
          dirty,
          errors,
          handleSubmit,
          hasValidationErrors,
          submitFailed,
          submitting,
          form,
          values,
        }) => {
          const errorsClientSide = [errorSet(errors, fields)];

          const handleSubmitDraft = async () => {
            setIsSubmittingDraft(true);
            try {
              await onSubmit(form, values, true);
              form.reset(values);
            } finally {
              setIsSubmittingDraft(false);
            }
          };

          const validate = composeValidators(
            required,
            minValue(QUESTION_MIN_TITLE_LENGTH),
            endsWithQuestionMark(),
          );

          const sidebar = isEdit ? (
            <Button
              data-cy="delete"
              onClick={(evt) => {
                setShowDeleteModal(true);
                evt.preventDefault();
              }}
              variant="destructive"
              size="lg"
              type="submit"
              disabled={submitting || isSubmittingDraft}
              className="self-stretch"
            >
              {buttons.deletion.text}
            </Button>
          ) : null;

          return (
            <FormWrapper
              buttonLabel={buttons[props.formAction]}
              errorsClientSide={errorsClientSide}
              guidelines={<QuestionPostingGuidelines />}
              handleSubmit={handleSubmit}
              handleSubmitDraft={handleSubmitDraft}
              hasValidationErrors={hasValidationErrors}
              heading={headings[props.formAction]}
              sidebar={sidebar}
              submitFailed={submitFailed}
              submitting={submitting || isSubmittingDraft}
              hideSubmittingMessage={true}
              unsavedChangesDialog={<UnsavedChangesDialog hasChanges={dirty && !isDeleting} />}
            >
              <TitleField
                placeholder={fields.title.placeholder}
                validate={validate}
                title={fields.title.title}
              />
              <QuestionDescriptionField />
              <QuestionImagesField
                contentType="questions"
                contentId={id}
                maxImages={QUESTION_MAX_IMAGES}
              />
              <CategoryField type="questions" title={fields.category.title} required />
              <TagsField title={fields.tags.title} />
              <Field name="website">
                {({ input }) => (
                  <input
                    {...input}
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      width: 1,
                      height: 1,
                      opacity: 0,
                      pointerEvents: 'none',
                      left: -9999,
                    }}
                  />
                )}
              </Field>
            </FormWrapper>
          );
        }}
      />
      <ConfirmModal
        isOpen={showDeleteModal}
        message={buttons.deletion.message}
        confirmButtonText={buttons.deletion.confirm}
        handleCancel={() => setShowDeleteModal(false)}
        handleConfirm={handleDelete}
        confirmVariant="destructive"
      />
    </>
  );
};

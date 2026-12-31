import { DBMedia, MediaWithPublicUrl, ResearchUpdateFormData } from 'oa-shared';
import { commonStyles } from 'oa-themes';
import { useState } from 'react';
import { useForm, useFormState } from 'react-final-form';
import { FormFieldWrapper } from 'src/pages/common/FormFields';
import { ImageInputFieldWrapper } from 'src/pages/common/FormFields/ImageInputFieldWrapper';
import { uploadLabels } from 'src/pages/common/FormFields/labels';
import { storageService } from 'src/services/storageService';
import { Flex, Spinner, Text } from 'theme-ui';
import { ImageInput } from '@/components/ui/image-input';

interface IProps {
  contentId: number;
}

export const ResearchImagesField = (props: IProps) => {
  const form = useForm();
  const state = useFormState<ResearchUpdateFormData>();
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleImageSelect = async (file: File | undefined, index: number) => {
    if (!file) {
      return;
    }

    setUploadingIndex(index);
    setUploadError(null);

    try {
      const uploadedImage = await storageService.imageUpload(props.contentId, 'research', file);

      // Set the image at the specific index
      const currentImages = state.values.images || [];
      const updatedImages = [...currentImages];
      updatedImages[index] = uploadedImage;
      form.change('images', updatedImages);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : uploadLabels.imageError);
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleImageError = (error: string) => {
    setUploadError(error);
  };

  const currentImages: DBMedia[] = state.values.images || [];

  const removeImage = (index: number) => {
    form.change(
      'images',
      state.values.images?.slice(0, index).concat(state.values.images?.slice(index + 1)),
    );
  };

  return (
    <FormFieldWrapper htmlFor="images" text="Images">
      {uploadError && (
        <Text sx={{ color: 'error', fontSize: 1, mb: 2, width: '100%' }}>{uploadError}</Text>
      )}

      <Flex sx={{ gap: 2, flexWrap: 'wrap' }}>
        {state.values.images?.map((image: MediaWithPublicUrl, i: number) => (
          <ImageInputFieldWrapper key={`image-upload-${i}`} data-cy={`image-upload-${i}`}>
            <ImageInput
              image={image}
              onFilesChange={(file) => {
                if (!file) {
                  removeImage(i);
                }
              }}
              onError={setUploadError}
            />
          </ImageInputFieldWrapper>
        ))}

        {currentImages.length < 10 && (
          <ImageInputFieldWrapper data-cy="new-image-upload">
            {uploadingIndex === currentImages.length ? (
              <Spinner size={20} sx={{ color: commonStyles.colors.darkGrey }} />
            ) : (
              <ImageInput
                onFilesChange={(file) => handleImageSelect(file, currentImages.length)}
                onError={handleImageError}
              />
            )}
          </ImageInputFieldWrapper>
        )}
      </Flex>
    </FormFieldWrapper>
  );
};

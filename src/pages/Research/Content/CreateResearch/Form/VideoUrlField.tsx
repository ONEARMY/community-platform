import { Field } from 'react-final-form';
import { TextInputField } from 'src/common/Form/TextInput.field';
import { COMPARISONS } from 'src/utils/comparisons';
import { Flex, Label } from 'theme-ui';

import { updateForm as updateLabels } from '../../../labels';

const VideoUrlField = () => {
  const { title, placeholder } = updateLabels.videoUrl;

  return (
    <Flex sx={{ flexDirection: 'column' }} mb={3}>
      <Label htmlFor={`videoUrl`} sx={{ mb: 2 }}>
        {title}
      </Label>
      <Field
        name="videoUrl"
        data-cy="videoUrl"
        component={TextInputField}
        variant="filled"
        placeholder={placeholder}
        validate={(url, values) => validateMedia(url, values)}
        validateFields={[]}
        isEqual={COMPARISONS.textInput}
      />
    </Flex>
  );
};

const validateMedia = (videoUrl: string, values: any) => {
  const images = values.images;
  const existingImages = values.existingImages;

  if (videoUrl) {
    if ((images && images[0]) || (existingImages && existingImages[0])) {
      return 'Add images or a video, not both.';
    }
    const youtubeRegex = new RegExp(/(youtu\.be\/|youtube\.com\/(watch\?v=|embed\/|v\/))/gi);
    const urlValid = youtubeRegex.test(videoUrl);
    return urlValid
      ? null
      : "That doesn't look like a YouTube link. Try one like youtube.com/watch?v=…";
  }
  return (images && images[0]) || (existingImages && existingImages[0])
    ? null
    : 'Include either images or a video';
};

export default VideoUrlField;

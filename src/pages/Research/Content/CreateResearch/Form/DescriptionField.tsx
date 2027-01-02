import { Field } from 'react-final-form';
import { TextareaField } from 'src/common/Form/Textarea.field';
import { COMPARISONS } from 'src/utils/comparisons';
import { draftValidationWrapper, required } from 'src/utils/validators';
import { Flex, Label } from 'theme-ui';

import { RESEARCH_MAX_LENGTH } from '../../../constants';
import { updateForm as updateLabels } from '../../../labels';

export const DescriptionField = () => {
  const { title, placeholder } = updateLabels.description;

  return (
    <Flex sx={{ flexDirection: 'column' }} mb={3}>
      <Label htmlFor="description" sx={{ mb: 2 }}>
        {title}
      </Label>
      <Field
        id="description"
        name="description"
        data-cy="intro-description"
        validate={(value, allValues) => draftValidationWrapper(value, allValues, required)}
        validateFields={[]}
        isEqual={COMPARISONS.textInput}
        component={TextareaField}
        variant="filled"
        className="min-h-40"
        rows={10}
        maxLength={RESEARCH_MAX_LENGTH}
        showCharacterCount
        placeholder={placeholder}
      />
    </Flex>
  );
};

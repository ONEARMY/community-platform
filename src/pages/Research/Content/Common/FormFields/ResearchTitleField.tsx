import { Field } from 'react-final-form';
import { TextInputField } from 'src/common/Form/TextInput.field';
import { FormFieldWrapper } from 'src/pages/common/FormFields';
import { RESEARCH_TITLE_MAX_LENGTH, RESEARCH_TITLE_MIN_LENGTH } from 'src/pages/Research/constants';
import { researchForm } from 'src/pages/Research/labels';
import { COMPARISONS } from 'src/utils/comparisons';
import { composeValidators, minValue, required } from 'src/utils/validators';

export const ResearchTitleField = () => {
  const name = 'title';
  const { placeholder, title } = researchForm.title;

  return (
    <FormFieldWrapper htmlFor={name} text={title} required>
      <Field
        id={name}
        name={name}
        data-cy="intro-title"
        validateFields={[]}
        validate={composeValidators(required, minValue(RESEARCH_TITLE_MIN_LENGTH))}
        isEqual={COMPARISONS.textInput}
        component={TextInputField}
        variant="filled"
        maxLength={RESEARCH_TITLE_MAX_LENGTH}
        minLength={RESEARCH_TITLE_MIN_LENGTH}
        showCharacterCount
        placeholder={placeholder}
      />
    </FormFieldWrapper>
  );
};

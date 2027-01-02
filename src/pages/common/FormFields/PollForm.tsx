import { Card, Checkbox, Flex, Heading, Label, Text } from '@theme-ui/components';
import { FieldValidator } from 'final-form';
import { PollDTO } from 'oa-shared/models/poll';
import { Field, useForm } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { TextInputField } from 'src/common/Form/TextInput.field';
import { FormFieldWrapper } from 'src/pages/common/FormFields';
import { NEWS_MAX_TITLE_LENGTH, NEWS_MIN_TITLE_LENGTH } from 'src/pages/News/constants';
import { Button } from '@/components/ui/button';
import Add from '@/components/ui/icons/add.svg?react';
import Close from '@/components/ui/icons/close.svg?react';
import Difficulty from '@/components/ui/icons/difficulty.svg?react';

const ADD = 'Add poll';

interface IProps {
  validate: FieldValidator<string>;
  pollData: PollDTO | null;
}

export const PollForm = ({ validate }: IProps) => {
  const form = useForm();
  const poll: PollDTO = form.getState().values?.poll;

  const validatePollOptions = (options?: { description: string }[]) => {
    if (!options || options.length < 2) {
      return 'A poll must have at least 2 options.';
    }
    if (options.some((o) => !o.description)) {
      return 'Every option needs a description.';
    }
  };

  return (
    <>
      {!poll ? (
        <Button
          data-cy={`add-news`}
          type="button"
          variant="outline"
          size="lg"
          onClick={() =>
            form.change('poll', {
              title: '',
              options: [{ description: '' }, { description: '' }, { description: '' }],
              singleChoice: true,
            })
          }
          className="mt-3 w-fit"
        >
          <Difficulty data-icon="inline-start" aria-hidden="true" />
          {ADD}
        </Button>
      ) : (
        <Card sx={{ borderColor: 'offWhite' }}>
          <Flex p={3} sx={{ flexDirection: 'column', gap: 3 }}>
            <Flex p={0}>
              <Heading as="h3" variant="small" sx={{ flex: 1 }} mb={3}>
                {ADD}
              </Heading>
              <Button
                data-cy={`delete-poll`}
                type="button"
                variant="ghost"
                size="icon-lg"
                onClick={() => form.change('poll', null)}
                aria-label="Remove poll"
              >
                <Close aria-hidden="true" />
              </Button>
            </Flex>
            <FormFieldWrapper htmlFor="poll.title" text="Poll title" required>
              <Field
                data-cy={`field-poll-title`}
                name="poll.title"
                id="poll.title"
                validate={validate}
                component={TextInputField}
                variant="filled"
                placeholder="Add a title for your poll"
                minLength={NEWS_MIN_TITLE_LENGTH}
                maxLength={NEWS_MAX_TITLE_LENGTH}
                // showCharacterCount
              />
            </FormFieldWrapper>

            <FormFieldWrapper htmlFor="poll.options" text="Poll options">
              <FieldArray name="poll.options" validate={validatePollOptions}>
                {({ fields, meta }) => (
                  <>
                    {fields.map((name, index) => (
                      <div
                        key={name}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          marginTop: 3,
                        }}
                      >
                        <Field
                          data-cy={`field-poll-option-${index}`}
                          name={`${name}.description`}
                          component={TextInputField}
                          variant="filled"
                          placeholder={`Option ${index + 1}`}
                        />
                        <Button
                          data-cy={`remove-poll-option-${index}`}
                          type="button"
                          variant="ghost"
                          size="icon-lg"
                          onClick={() => fields.remove(index)}
                          aria-label="Remove option"
                        >
                          <Close aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                    {meta.submitFailed && meta.error && (
                      <Text
                        sx={{
                          color: 'error',
                          fontSize: 1,
                          mt: 1,
                        }}
                      >
                        {meta.error}
                      </Text>
                    )}
                    <Button
                      variant="outline"
                      size="lg"
                      type="button"
                      data-cy={`poll-add-option`}
                      onClick={() => fields.push({ description: '' })}
                      className="mt-3 w-fit"
                    >
                      <Add data-icon="inline-start" aria-hidden="true" />
                      Add option
                    </Button>
                  </>
                )}
              </FieldArray>
              <Label sx={{ mt: 3, gap: 1 }}>
                <Field name="poll.singleChoice">
                  {({ input }) => (
                    <Flex sx={{ alignItems: 'center' }}>
                      <Checkbox
                        sx={{
                          'input:checked ~ &': { color: 'highlight' },
                          'input:focus ~ &': { backgroundColor: 'white', color: 'highlight' },
                        }}
                        checked={!input.value}
                        onChange={() => input.onChange(!input.value)}
                      />
                      <Text>Allow people to vote for more than one option</Text>
                    </Flex>
                  )}
                </Field>
              </Label>
            </FormFieldWrapper>
          </Flex>
        </Card>
      )}
    </>
  );
};

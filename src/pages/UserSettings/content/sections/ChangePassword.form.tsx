import { FRIENDLY_MESSAGES } from 'oa-shared';
import { Field, Form } from 'react-final-form';
import { TextInputField } from 'src/common/Form/TextInput.field';
import { useToast } from 'src/common/Toast/useToast';
import { AccordionContent, AccordionItem, AccordionTrigger } from 'src/components/ui/accordion';
import { FormFieldWrapper } from 'src/pages/common/FormFields';
import { buttons, fields } from 'src/pages/UserSettings/labels';
import { Flex } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { accountService } from '../../services/account.service';

interface IFormValues {
  oldPassword: string;
  newPassword: string;
  repeatNewPassword: string;
}

export const ChangePasswordForm = () => {
  const toast = useToast();
  const formId = 'changePassword';

  const onSubmit = async (values: IFormValues) => {
    const { oldPassword, newPassword } = values;

    const promise = accountService.changePassword(oldPassword, newPassword);

    toast.promise(promise, {
      loading: 'Changing your password…',
      success: () => FRIENDLY_MESSAGES['auth/password-changed'],
      error: (error) => `Error: ${error.message}`,
    });
  };

  return (
    <Flex data-cy="changePasswordContainer" sx={{ flexDirection: 'column', gap: 2 }}>
      <AccordionItem>
        <AccordionTrigger
          title="Change password"
          subtitle="Change your password to a stronger one."
        />
        <AccordionContent>
          <Form
            onSubmit={onSubmit}
            id={formId}
            render={({ handleSubmit, submitting, values }) => {
              const { oldPassword, newPassword, repeatNewPassword } = values;
              const disabled =
                submitting ||
                !oldPassword ||
                !newPassword ||
                repeatNewPassword !== newPassword ||
                oldPassword === newPassword;

              return (
                <Flex data-cy="changePasswordForm" sx={{ flexDirection: 'column', gap: 1 }}>
                  <FormFieldWrapper text={fields.oldPassword.title} htmlFor="oldPassword" required>
                    <Field
                      autoComplete="off"
                      component={TextInputField}
                      type="password"
                      variant="filled"
                      data-cy="oldPassword"
                      name="oldPassword"
                      placeholder={fields.oldPassword.placeholder}
                      required
                    />
                  </FormFieldWrapper>

                  <FormFieldWrapper text={fields.newPassword.title} htmlFor="newPassword" required>
                    <Field
                      autoComplete="off"
                      component={TextInputField}
                      type="password"
                      variant="filled"
                      data-cy="newPassword"
                      name="newPassword"
                      placeholder={fields.newPassword.placeholder}
                      required
                    />
                  </FormFieldWrapper>

                  <FormFieldWrapper
                    text={fields.repeatNewPassword.title}
                    htmlFor="repeatNewPassword"
                    required
                  >
                    <Field
                      autoComplete="off"
                      component={TextInputField}
                      type="password"
                      variant="filled"
                      data-cy="repeatNewPassword"
                      name="repeatNewPassword"
                      placeholder={fields.repeatNewPassword.placeholder}
                      required
                    />
                  </FormFieldWrapper>

                  <Button
                    data-cy="changePasswordSubmit"
                    disabled={disabled}
                    form={formId}
                    onClick={handleSubmit}
                    type="submit"
                    className="self-start"
                  >
                    {buttons.submitNewPassword}
                  </Button>
                </Flex>
              );
            }}
          />
        </AccordionContent>
      </AccordionItem>
    </Flex>
  );
};

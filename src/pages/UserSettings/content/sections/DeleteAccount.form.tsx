import { Button, FieldInput } from 'oa-components';
import { useState } from 'react';
import { Form } from 'react-final-form';
import { useNavigate } from 'react-router';
import { PasswordField } from 'src/common/Form/PasswordField';
import { useToast } from 'src/common/Toast';
import { FormFieldWrapper } from 'src/pages/common/FormFields';
import { accountLabels, buttons, fields } from 'src/pages/UserSettings/labels';
import { Flex } from 'theme-ui';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { accountService } from '../../services/account.service';

interface IFormValues {
  password: string;
}

interface IProps {
  hasSubscription?: boolean;
}

export const DeleteAccountForm = ({ hasSubscription }: IProps) => {
  const navigate = useNavigate();
  const toast = useToast();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingPassword, setPendingPassword] = useState('');

  const formId = 'deleteAccount';

  const onSubmit = (values: IFormValues) => {
    setPendingPassword(values.password);
    setIsConfirmOpen(true);
  };

  const onConfirm = async () => {
    setIsConfirmOpen(false);

    toast.promise(accountService.deleteAccount(pendingPassword), {
      loading: 'Deleting your account…',
      success: () => {
        // Navigate after successful deletion
        navigate('/');
        return 'Account deleted.';
      },
      error: (error) => {
        return error.message || "We couldn't delete your account. Try again.";
      },
    });
  };

  return (
    <Flex data-cy="deleteAccountContainer" sx={{ flexDirection: 'column', gap: 2 }}>
      <AccordionItem>
        <AccordionTrigger
          title={fields.deleteAccount.title}
          subtitle={fields.deleteAccount.description}
        />
        <AccordionContent>
          <Form
            onSubmit={onSubmit}
            id={formId}
            render={({ handleSubmit, submitting, values }) => {
              const disabled = submitting || !values.password;

              return (
                <Flex data-cy="deleteAccountForm" sx={{ flexDirection: 'column', gap: 2 }}>
                  <FormFieldWrapper text={fields.password.title} htmlFor="password" required>
                    <PasswordField
                      autoComplete="off"
                      component={FieldInput}
                      data-cy="deleteAccountPassword"
                      name="password"
                      placeholder={accountLabels.password}
                      required
                    />
                  </FormFieldWrapper>

                  <Button
                    data-cy="deleteAccountSubmit"
                    disabled={disabled}
                    form={formId}
                    onClick={handleSubmit}
                    type="submit"
                    variant="destructive"
                    sx={{
                      alignSelf: 'flex-start',
                    }}
                  >
                    {buttons.deleteAccount}
                  </Button>
                </Flex>
              );
            }}
          />
        </AccordionContent>
      </AccordionItem>

      <ConfirmModal
        isOpen={isConfirmOpen}
        message="Delete your account? This will:"
        confirmButtonText="Delete my account"
        handleCancel={() => setIsConfirmOpen(false)}
        handleConfirm={onConfirm}
        confirmVariant="destructive"
        checkboxLabel="I understand this can't be undone"
        width={500}
      >
        <ul>
          <li>Permanently delete your account</li>
          <li>Permanently delete your profile data</li>
          {hasSubscription && <li>Cancel your supporter subscription</li>}
          <li>Log you out</li>
        </ul>
      </ConfirmModal>
    </Flex>
  );
};

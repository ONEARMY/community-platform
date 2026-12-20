import { NotificationsPreferences, NotificationsPreferencesViaEmailFormData } from 'oa-shared';
import { useEffect, useState } from 'react';
import { useToast } from 'src/common/Toast';
import { form, settingsToasts } from 'src/pages/UserSettings/labels';
import { notificationsPreferencesViaEmailService } from 'src/services/notificationsPreferencesViaEmailService';
import { SupabaseNotificationsForm } from './SupabaseNotificationsForm';

interface IProps {
  userCode: string;
  source?: string;
  onInvalidCode: () => void;
}

export const SupabaseNotificationsViaEmail = ({ userCode, source, onInvalidCode }: IProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [initialValues, setInitialValues] =
    useState<NotificationsPreferencesViaEmailFormData | null>(null);
  const toast = useToast();

  const refreshPreferences = async () => {
    const preferences = await notificationsPreferencesViaEmailService.getPreferences(userCode);

    if (!preferences) {
      onInvalidCode();
      return null;
    }

    const asFormData = {
      ...NotificationsPreferences.toFormData(preferences),
      isContactable: preferences.isContactable,
      userCode: userCode,
    };

    setInitialValues(asFormData);
    setIsLoading(false);
  };

  useEffect(() => {
    refreshPreferences();
  }, []);

  const onSubmit = async (values: NotificationsPreferencesViaEmailFormData) => {
    const promise = notificationsPreferencesViaEmailService.setPreferences({
      ...values,
      userCode,
    });

    toast.promise(promise, {
      loading: settingsToasts.savingNotifications,
      success: () => {
        refreshPreferences();
        return form.saveNotificationPreferences;
      },
      error: (error) => {
        return `Error: ${error.message}`;
      },
    });
  };

  const onUnsubscribe = async () => {
    const promise = notificationsPreferencesViaEmailService.unsubscribe(userCode, source);
    toast.promise(promise, {
      loading: settingsToasts.unsubscribing,
      success: () => {
        refreshPreferences();
        return form.saveNotificationPreferences;
      },
      error: (error) => {
        return `Error: ${error.message}`;
      },
    });
  };

  if (!userCode) {
    return null;
  }

  return (
    <SupabaseNotificationsForm
      initialValues={initialValues || null}
      isLoading={isLoading}
      onSubmit={onSubmit as any}
      onUnsubscribe={onUnsubscribe}
      profileIsContactable={initialValues?.isContactable}
    />
  );
};

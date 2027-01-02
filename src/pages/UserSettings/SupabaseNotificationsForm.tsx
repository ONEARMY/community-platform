import type { NotificationsPreferencesFormData } from 'oa-shared';
import { useContext, useState } from 'react';
import { Field, type FieldRenderProps, Form } from 'react-final-form';
import { Link } from 'react-router';
import { Flex } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import CommentIcon from '@/components/ui/icons/comment.svg?react';
import EmailIcon from '@/components/ui/icons/email.svg?react';
import InformationIcon from '@/components/ui/icons/information.svg?react';
import NewsIcon from '@/components/ui/icons/news.svg?react';
import ReplyIcon from '@/components/ui/icons/reply.svg?react';
import ServiceEmailIcon from '@/components/ui/icons/service-email.svg?react';
import UpdateIcon from '@/components/ui/icons/update.svg?react';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { TenantContext } from '../common/TenantContext';
import { ContentReachRadioOptions } from './content/fields/ContentReachPreferenceField';
import { ContentReachSwitch } from './content/fields/ContentReachSwitch';
import { NotificationRow } from './NotificationRow';

const SERVICE_REQUIRED = "We have to send these, so you can't turn them off.";

const formId = 'SupabaseNotifications';

const NotificationSwitch = ({ input, meta: _, ...rest }: FieldRenderProps<boolean>) => (
  <Switch
    {...rest}
    variant="highlight"
    className="mr-2"
    checked={!!input.value}
    onCheckedChange={input.onChange}
  />
);

interface IProps {
  initialValues: NotificationsPreferencesFormData | null;
  isLoading: boolean;
  onSubmit: (values: NotificationsPreferencesFormData) => Promise<void>;
  onUnsubscribe: () => Promise<void>;
  profileIsContactable?: boolean;
}

export const SupabaseNotificationsForm = (props: IProps) => {
  const { initialValues, isLoading, onSubmit, onUnsubscribe, profileIsContactable } = props;
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const tenantContext = useContext(TenantContext);
  const showMessagingSetting = !tenantContext?.noMessaging;

  return (
    <Form
      id={formId}
      onSubmit={onSubmit}
      initialValues={initialValues || undefined}
      render={({ submitting, handleSubmit, values }) => {
        if (isLoading) {
          return (
            <Flex sx={{ minHeight: '700px', alignItems: 'center', justifyContent: 'center' }}>
              <Spinner />
            </Flex>
          );
        }

        let rowIndex = 0;

        return (
          <Flex sx={{ flexDirection: 'column', gap: 4 }}>
            <Flex sx={{ flexDirection: 'column' }}>
              <NotificationRow
                index={rowIndex++}
                icon={NewsIcon}
                name="News updates"
                description="Get notified when news is posted"
                control={<ContentReachSwitch />}
                subContent={<ContentReachRadioOptions />}
              />

              <NotificationRow
                index={rowIndex++}
                icon={CommentIcon}
                name="New comments"
                description="Top-level comments on your contributions or ones you follow"
                control={
                  <Field
                    component={NotificationSwitch}
                    data-cy={`${formId}-field-comments`}
                    name="comments"
                  />
                }
              />

              <NotificationRow
                index={rowIndex++}
                icon={ReplyIcon}
                name="New replies"
                description="Replies to your comments or threads you follow. You can follow or unfollow any thread from its comment options."
                control={
                  <Field
                    component={NotificationSwitch}
                    data-cy={`${formId}-field-replies`}
                    name="replies"
                  />
                }
              />

              <NotificationRow
                index={rowIndex++}
                icon={UpdateIcon}
                name="Research updates"
                description="Updates on research you follow."
                control={
                  <Field
                    component={NotificationSwitch}
                    data-cy={`${formId}-field-research_updates`}
                    name="researchUpdates"
                  />
                }
              />

              <NotificationRow
                index={rowIndex++}
                icon={ServiceEmailIcon}
                name="Service emails"
                description="Password resets, email confirmations and other account emails"
                control={
                  <Tooltip>
                    <TooltipTrigger
                      render={<span tabIndex={0} />}
                      aria-label={SERVICE_REQUIRED}
                      className="mr-2.5 inline-flex text-muted-foreground"
                    >
                      <InformationIcon className="size-5" />
                    </TooltipTrigger>
                    <TooltipContent className="text-center">{SERVICE_REQUIRED}</TooltipContent>
                  </Tooltip>
                }
              />

              {showMessagingSetting && (
                <NotificationRow
                  index={rowIndex++}
                  icon={EmailIcon}
                  name="Receiving messages"
                  description="Through the contact form on your profile"
                  control={
                    <Link
                      data-cy="messages-link"
                      to="/settings/profile#public-contact"
                      className="text-center hover:underline"
                    >
                      {profileIsContactable
                        ? 'Stop receiving messages'
                        : 'Start receiving messages'}
                    </Link>
                  }
                />
              )}
            </Flex>
            <Flex sx={{ gap: 2 }}>
              <Button
                type="submit"
                form={formId}
                data-cy="save-notifications-preferences"
                size="lg"
                onClick={handleSubmit}
                disabled={submitting}
              >
                Update preferences
              </Button>
              <Button
                data-cy="save-notifications-preferences-unsubscribe"
                variant="destructive"
                size="lg"
                onClick={() => setShowDeleteModal(true)}
                disabled={submitting}
              >
                Unsubscribe from all emails
              </Button>
              <ConfirmModal
                isOpen={showDeleteModal}
                message="Unsubscribe from all emails? This includes any new types we add later."
                confirmButtonText="Unsubscribe"
                handleCancel={() => setShowDeleteModal(false)}
                handleConfirm={() => {
                  onUnsubscribe();
                  setShowDeleteModal(false);
                }}
                confirmVariant="destructive"
              />
            </Flex>
          </Flex>
        );
      }}
    />
  );
};

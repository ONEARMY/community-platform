import type { ContentReach, NotificationsPreferences } from 'oa-shared';
import { contentReachSettings } from 'oa-shared';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useToast } from 'src/common/Toast';
import type { NavIcon } from 'src/pages/PageList';
import { emailPreferences as labels } from 'src/pages/SignUp/labels';
import { notificationsPreferencesService } from 'src/services/notificationsPreferencesService';
import { Box, Flex, Heading, Radio, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import EmailIcon from '@/components/ui/icons/email.svg?react';
import EmailOffIcon from '@/components/ui/icons/email-off.svg?react';
import EmailStackIcon from '@/components/ui/icons/email-stack.svg?react';

type Choice = Exclude<ContentReach, null>;

const icons: Record<Choice, NavIcon> = {
  all: EmailStackIcon,
  important: EmailIcon,
  none: EmailOffIcon,
};

const options = contentReachSettings.map((setting) => ({
  value: setting.value,
  Icon: icons[setting.value],
  title: setting.preferencesLabel,
  description: setting.description,
}));

interface IProps {
  onDone?: () => void;
  preview?: boolean;
}

export const EmailPreferences = ({ onDone, preview = false }: IProps) => {
  const navigate = useNavigate();
  const toast = useToast();
  const [selected, setSelected] = useState<Choice>('important');
  const [saved, setSaved] = useState<NotificationsPreferences | null>(null);
  const [loading, setLoading] = useState(!preview);
  const [submitting, setSubmitting] = useState(false);

  const done = onDone ?? (() => navigate('/settings/profile'));

  useEffect(() => {
    if (preview) {
      return;
    }

    notificationsPreferencesService.getPreferences().then((preferences) => {
      if (preferences) {
        setSaved(preferences);
        setSelected(preferences.contentReach ?? 'important');
      }
      setLoading(false);
    });
  }, [preview]);

  const onSubmit = () => {
    if (preview) {
      done();
      return;
    }

    setSubmitting(true);

    const promise = notificationsPreferencesService.setPreferences({
      comments: saved?.comments ?? true,
      replies: saved?.replies ?? true,
      researchUpdates: saved?.researchUpdates ?? true,
      isUnsubscribed: false,
      contentReach: selected === 'none' ? null : { value: selected, label: selected },
    });

    toast.promise(promise, {
      loading: labels.toast.loading,
      success: () => {
        done();
        return labels.toast.success;
      },
      error: (error) => {
        done();
        return `Error: ${error.message}`;
      },
      finally: () => setSubmitting(false),
    });
  };

  return (
    <Flex sx={{ flexDirection: 'column', gap: 8, width: '100%' }}>
      <Flex sx={{ flexDirection: 'column', gap: 1 }}>
        <Heading sx={{ fontSize: [5, 6] }}>{labels.heading}</Heading>
        <Text sx={{ color: 'darkGrey', fontFamily: 'body', lineHeight: '150%', fontSize: [2, 3] }}>
          {labels.subtitle}
        </Text>
      </Flex>

      <Flex sx={{ flexDirection: 'column', gap: 8 }}>
        {options.map((option) => {
          const isSelected = selected === option.value;
          return (
            <Flex
              key={option.value}
              as="label"
              data-cy={`email-preference-${option.value}`}
              onClick={() => setSelected(option.value)}
              sx={{
                alignItems: 'center',
                gap: 3,
                cursor: 'pointer',
                ':hover': { opacity: 0.8 },
              }}
            >
              <Flex
                sx={{
                  bg: 'palegrey',
                  borderRadius: 2,
                  padding: 2,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <option.Icon aria-hidden="true" className="size-6" />
              </Flex>

              <Box sx={{ flex: 1 }}>
                <Text as="h4" sx={{ display: 'block' }}>
                  {option.title}
                </Text>
                <Text
                  sx={{ color: 'darkGrey', fontSize: 2, fontFamily: 'body', lineHeight: '150%' }}
                >
                  {option.description}
                </Text>
              </Box>

              <Radio
                name="email-preference"
                checked={isSelected}
                onChange={() => setSelected(option.value)}
                sx={{ 'input:checked ~ &': { color: 'highlight' } }}
              />
            </Flex>
          );
        })}
      </Flex>

      <Button
        type="button"
        data-cy="email-preferences-submit"
        size="lg"
        disabled={submitting || loading}
        onClick={onSubmit}
        className="w-full"
      >
        {labels.submit}
      </Button>
    </Flex>
  );
};

import { commonStyles } from 'oa-themes';
import { Link } from 'react-router';
import type { ExternalToast } from 'sonner';
import { toast } from 'sonner';
import { contentLabels } from 'src/pages/common/labels';
import { Box, Flex, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import CloseIcon from '@/components/ui/icons/close.svg?react';
import ErrorIcon from '@/components/ui/icons/error.svg?react';
import InformationIcon from '@/components/ui/icons/information.svg?react';
import SpinnerIcon from '@/components/ui/icons/spinner.svg?react';
import SuccessIcon from '@/components/ui/icons/success.svg?react';
import WarningIcon from '@/components/ui/icons/warning.svg?react';

const typeIcons = {
  success: SuccessIcon,
  info: InformationIcon,
  warning: WarningIcon,
  error: ErrorIcon,
};

export interface CustomToastProps {
  message: string;
  description?: string;
  type: 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';
  actionLink?: {
    href: string;
    label: string;
  };
  actionButton?: {
    label: string;
    callback: () => void;
  };
  toastId?: string | number;
}

const getBorderColor = (type: CustomToastProps['type']) => {
  switch (type) {
    case 'success':
      return commonStyles.colors.green;
    case 'error':
      return commonStyles.colors.red;
    case 'warning':
      return commonStyles.colors.activeYellow;
    case 'info':
      return commonStyles.colors.blue;
    case 'loading':
    default:
      return commonStyles.colors.grey;
  }
};

export const CustomToast = ({
  message,
  description,
  type,
  actionLink,
  actionButton,
  toastId,
}: CustomToastProps) => {
  const TypeIcon = type === 'default' || type === 'loading' ? null : typeIcons[type];

  const handleClose = () => {
    if (toastId) {
      toast.dismiss(toastId);
    }
  };

  return (
    <Box
      sx={{
        border: '2px solid',
        borderRadius: 1,
        backgroundColor: commonStyles.colors.white,
      }}
      data-cy="toast"
    >
      <Flex
        sx={{
          alignItems: 'center',
          gap: 3,
          padding: 3,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)',
          borderLeft: `6px solid ${getBorderColor(type)}`,
          borderRadius: '3px',
        }}
      >
        <Flex sx={{ alignItems: 'center', flex: 1, minWidth: 0, gap: 2 }}>
          {type === 'loading' && (
            <SpinnerIcon aria-hidden="true" className="size-4 shrink-0 animate-spin" />
          )}
          {TypeIcon && (
            <TypeIcon
              aria-hidden="true"
              data-cy={`toast-icon-${type}`}
              className="size-6 shrink-0"
            />
          )}
          <Flex sx={{ flexDirection: 'column' }}>
            <Text
              data-cy="toast-message"
              sx={{
                fontWeight: 600,
                color: 'black',
              }}
            >
              {message}
            </Text>
            {description && (
              <Text
                data-cy="toast-description"
                sx={{
                  fontSize: 2,
                  color: 'grey',
                }}
              >
                {description}
              </Text>
            )}
          </Flex>
        </Flex>
        {actionLink && (
          <Link
            to={actionLink.href}
            onClick={handleClose}
            data-cy="toast-action-link"
            style={{ fontWeight: 500, color: 'black', textDecoration: 'underline' }}
          >
            {actionLink.label}
          </Link>
        )}
        {actionButton && (
          <Button
            onClick={() => {
              actionButton.callback();
              handleClose();
            }}
            data-cy="toast-action-button"
            size="default"
          >
            {actionButton.label}
          </Button>
        )}
        {!actionLink && !actionButton && (
          <button
            type="button"
            aria-label={contentLabels.close}
            onClick={handleClose}
            className="cursor-pointer"
          >
            <CloseIcon aria-hidden="true" className="size-5" />
          </button>
        )}
      </Flex>
    </Box>
  );
};

export const createToastOptions = (
  type: 'default' | 'success' | 'info' | 'warning' | 'error',
): ExternalToast => ({
  duration: type === 'error' ? 6000 : 4000,
  unstyled: true,
});

import { Check } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef } from 'react';
import { Box, Flex, Input, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { referralLabels } from './labels';
import { useSupporterContext } from './SupporterContext';

export const ReferralCodeField = () => {
  const {
    referralStatus,
    referralInput,
    setReferralInput,
    appliedReferral,
    isLoading,
    onOpenReferral,
    onApplyReferral,
    onRemoveReferral,
  } = useSupporterContext();

  const inputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);
  const isChecking = referralStatus === 'checking';
  const isLocked = isChecking || isLoading;

  useEffect(() => {
    const isOpen = referralStatus === 'open';
    if (isOpen && !wasOpenRef.current) {
      inputRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [referralStatus]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (referralInput.trim() && !isLocked) {
        onApplyReferral();
      }
    }
  };

  if (referralStatus === 'closed') {
    return (
      <Box sx={{ width: '100%', border: '1px dashed rgba(0, 0, 0, 0.25)', borderRadius: '5px' }}>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="w-full justify-start"
          data-cy="referral-toggle"
          onClick={onOpenReferral}
          disabled={isLoading}
        >
          {referralLabels.toggle}
        </Button>
      </Box>
    );
  }

  if (referralStatus === 'applied' && appliedReferral) {
    return (
      <Flex
        data-cy="referral-applied"
        sx={{
          flexDirection: 'column',
          gap: '4px',
          width: '100%',
          px: '15px',
          py: '12px',
          bg: 'background',
          border: '1px solid rgba(0, 0, 0, 0.2)',
          borderRadius: '5px',
        }}
      >
        <Flex sx={{ alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <Flex sx={{ alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <Text sx={{ fontSize: '15px', fontWeight: 600, color: 'black' }}>
              {referralLabels.applied}
            </Text>
            <Check size={16} aria-hidden="true" />
            <Text sx={{ fontSize: '14px', color: 'darkGrey' }}>{appliedReferral.code}</Text>
          </Flex>
          <Button
            type="button"
            variant="link"
            size="sm"
            data-cy="referral-remove"
            onClick={onRemoveReferral}
            disabled={isLoading}
          >
            {referralLabels.remove}
          </Button>
        </Flex>
        {appliedReferral.displayName && (
          <Text sx={{ fontSize: '14px', color: 'darkGrey' }}>
            {referralLabels.referredBy(appliedReferral.displayName)}
          </Text>
        )}
      </Flex>
    );
  }

  const isNotFound = referralStatus === 'not-found';
  const isUnavailable = referralStatus === 'unavailable';
  const canApply = !!referralInput.trim() && !isLocked;

  return (
    <Flex
      data-cy="referral-open"
      sx={{
        flexDirection: 'column',
        gap: '8px',
        width: '100%',
        p: '10px',
        border: '1px dashed',
        borderColor: isNotFound ? 'error' : 'rgba(0, 0, 0, 0.35)',
        borderRadius: '5px',
      }}
    >
      <Flex sx={{ gap: '8px', alignItems: 'center', width: '100%' }}>
        <Input
          ref={inputRef}
          data-cy="referral-input"
          aria-label={referralLabels.placeholder}
          placeholder={referralLabels.placeholder}
          value={referralInput}
          onChange={(e) => setReferralInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLocked}
          aria-invalid={isNotFound}
          sx={{
            flex: 1,
            minWidth: 0,
            height: '44px',
            px: '12px',
            bg: 'background',
            border: 'none',
            borderRadius: '5px',
            fontSize: '15px',
            '&:focus': {
              outline: '2px solid',
              outlineColor: 'black',
            },
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="lg"
          data-cy="referral-apply"
          onClick={onApplyReferral}
          disabled={!canApply}
        >
          {isChecking ? referralLabels.checking : referralLabels.apply}
        </Button>
      </Flex>
      {(isNotFound || isUnavailable) && (
        <Text data-cy="referral-error" sx={{ fontSize: '14px', color: 'error' }}>
          {isNotFound ? referralLabels.notFound : referralLabels.unavailable}
        </Text>
      )}
    </Flex>
  );
};

import { ContentReach, contentReachSettings } from 'oa-shared';
import { useField } from 'react-final-form';
import { Switch } from '@/components/ui/switch';

export const ContentReachSwitch = () => {
  const { input } = useField('contentReach');
  const isEnabled = !!input.value?.value;

  const handleSwitchToggle = () => {
    if (isEnabled) {
      input.onChange(null);
    } else {
      input.onChange({
        value: 'important' satisfies ContentReach,
        label: contentReachSettings.find((x) => x.value === 'important')!.preferencesLabel,
      });
    }
  };

  return (
    <Switch
      variant="highlight"
      className="mr-2"
      checked={isEnabled}
      onCheckedChange={handleSwitchToggle}
    />
  );
};

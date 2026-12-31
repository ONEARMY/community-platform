import type { Profile } from 'oa-shared';
import { useField } from 'react-final-form';
import { BanUserButton } from 'src/pages/User/content/BanUserButton';
import { SettingsSubheading } from 'src/pages/UserSettings/content/elements';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ProfileCheckboxField } from './fields';
import { ROLE_OPTIONS } from './roleOptions';

interface IProps {
  profile: Profile;
  onBanned: () => void;
}

export function AccessTab({ profile, onBanned }: IProps) {
  const { input: roles } = useField<string[]>('roles');

  const toggleRole = (role: string, checked: boolean) =>
    roles.onChange(
      checked ? [...roles.value, role] : roles.value.filter((value) => value !== role),
    );

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3">
        <SettingsSubheading>Messaging</SettingsSubheading>
        <ProfileCheckboxField name="isContactable" label="Other members can contact them" />
        <ProfileCheckboxField
          name="isBlockedFromMessaging"
          label="Block them from sending messages"
        />
      </section>

      <section className="flex flex-col gap-3 rounded-md border p-3">
        <div>
          <SettingsSubheading>Roles</SettingsSubheading>
          <p className="text-muted-foreground">
            Roles change what someone can do across the community.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ROLE_OPTIONS.map(({ value, label }) => (
            <Label key={value} weight="normal">
              <Checkbox
                checked={roles.value.includes(value)}
                onCheckedChange={(checked) => toggleRole(value, checked)}
              />
              {label}
            </Label>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start gap-3 rounded-md border border-destructive p-3">
        <div>
          <SettingsSubheading>Ban</SettingsSubheading>
          <p className="text-muted-foreground">
            Locks them out of every community. This can't be undone here.
          </p>
        </div>
        <BanUserButton profile={profile} onBanned={onBanned} />
      </section>
    </div>
  );
}

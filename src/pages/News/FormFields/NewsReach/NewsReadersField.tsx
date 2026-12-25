import { emailGuideReaders, type ProfileBadge } from 'oa-shared';
import { useEffect, useState } from 'react';
import { useField } from 'react-final-form';
import { ProfileBadgeService } from 'src/services/profileBadgeService';
import { Checkbox } from '@/components/ui/checkbox';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { HAS_FREE_FOLLOWERS } from '../../constants';
import { fields } from '../../labels';
import { getBadgeIds } from './getBadgeIds';

const LABEL_ID = 'news-readers-label';
const HELP_ID = 'news-readers-help';
const MEMBERS_LABEL_ID = 'news-members-label';

export function NewsReadersField({ disabled }: { disabled: boolean }) {
  const { input } = useField<(string | null)[] | null>('profileBadges', { allowNull: true });
  const [badges, setBadges] = useState<ProfileBadge[]>([]);

  useEffect(() => {
    const loadBadges = async () => {
      const profileBadges = await ProfileBadgeService.getProfileBadges();
      setBadges(
        (profileBadges || []).filter((badge) => badge.isAudience !== false && !badge.isDisabled),
      );
    };

    loadBadges();
  }, []);

  const selectedIds = getBadgeIds(input.value);
  const readers = selectedIds.length > 0 ? 'members' : 'everyone';
  const allIds = badges.map((badge) => badge.id.toString());
  const tickedIds = allIds.filter((id) => selectedIds.includes(id));

  const changeReaders = ([value]: string[]) => {
    if (!value) {
      return;
    }
    input.onChange(value === 'members' ? allIds : [null]);
  };

  const changeBadge = (id: string, isTicked: boolean) => {
    const ids = allIds.filter((other) => (other === id ? isTicked : tickedIds.includes(other)));
    if (ids.length > 0) {
      input.onChange(ids);
    }
  };

  const showHelp = readers === 'members' || HAS_FREE_FOLLOWERS;

  return (
    <div className="flex flex-col gap-2">
      <span id={LABEL_ID} className="font-heading text-base">
        {fields.profileBadges.title}
      </span>
      <ToggleGroup
        variant="primary"
        size="lg"
        value={[readers]}
        onValueChange={changeReaders}
        disabled={disabled}
        aria-labelledby={LABEL_ID}
        aria-describedby={showHelp ? HELP_ID : undefined}
      >
        <ToggleGroupItem value="everyone">{emailGuideReaders.everyone}</ToggleGroupItem>
        <ToggleGroupItem value="members" disabled={disabled || badges.length === 0}>
          {emailGuideReaders.members}
        </ToggleGroupItem>
      </ToggleGroup>
      {showHelp && (
        <p id={HELP_ID} className="text-sm text-grey">
          {readers === 'members'
            ? 'Others see a blurred preview with the summary.'
            : 'Public, free followers too.'}
        </p>
      )}
      {readers === 'members' && (
        <div
          role="group"
          aria-labelledby={MEMBERS_LABEL_ID}
          className="flex flex-wrap items-center gap-x-4"
        >
          <span id={MEMBERS_LABEL_ID} className="text-sm text-grey">
            Which members?
          </span>
          {badges.map((badge) => {
            const id = badge.id.toString();
            const isTicked = tickedIds.includes(id);

            return (
              <label key={id} className="flex min-h-9 items-center gap-2 text-sm">
                <Checkbox
                  checked={isTicked}
                  onCheckedChange={(checked) => changeBadge(id, checked)}
                  readOnly={isTicked && tickedIds.length === 1}
                  disabled={disabled}
                />
                {badge.displayName}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

import type { ProfileCategory, ProfileTag } from 'oa-shared';
import { useEffect, useState } from 'react';
import { profileTagsService } from 'src/services/profileTagsService';
import { MultiCombobox } from '../Form/MultiCombobox';

interface IProps {
  value: number[];
  onChange: (val: number[]) => void;
  profileType: string | undefined;
  maxTotal: number;
  'aria-label'?: string;
}

const getProfileCategory = (profileType: string | undefined): ProfileCategory =>
  !profileType || profileType === 'member' ? 'member' : 'space';

const toOption = ({ id, name }: ProfileTag) => ({ value: String(id), label: name });

export const ProfileTagsSelect = ({ value, onChange, profileType, maxTotal, ...rest }: IProps) => {
  const [allTags, setAllTags] = useState<ProfileTag[]>([]);

  useEffect(() => {
    const initTags = async () => {
      const tags = await profileTagsService.getAllTags();

      if (!tags) {
        return;
      }
      setAllTags(tags);
    };

    initTags();
  }, []);

  const category = getProfileCategory(profileType);

  return (
    <MultiCombobox
      {...rest}
      data-cy="profile-tag-select"
      options={allTags.filter((tag) => tag.profileType === category).map(toOption)}
      value={allTags.filter((tag) => value.includes(tag.id)).map(toOption)}
      onChange={(tags) => onChange(tags.map((tag) => Number(tag.value)))}
      max={maxTotal}
      placeholder="Select..."
      emptyMessage="No tags found"
    />
  );
};

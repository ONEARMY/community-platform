import type { Tag } from 'oa-shared';
import { useEffect, useState } from 'react';
import { tagsService } from 'src/services/tagsService';
import { MultiCombobox } from '../Form/MultiCombobox';

const MAX_TAGS = 4;

interface IProps {
  value: number[];
  onChange: (val: number[]) => void;
  id?: string;
  placeholder?: string;
}

export const TagsSelect = ({ value, onChange, id, placeholder }: IProps) => {
  const [allTags, setAllTags] = useState<Tag[]>([]);

  useEffect(() => {
    const initTags = async () => {
      const tags = await tagsService.getAllTags();
      if (!tags) {
        return;
      }

      setAllTags(tags);
    };

    initTags();
  }, []);

  const options = allTags.map(({ id, name }) => ({ value: String(id), label: name }));

  return (
    <MultiCombobox
      data-cy="tag-select"
      id={id}
      options={options}
      value={options.filter((option) => value.includes(Number(option.value)))}
      onChange={(tags) => onChange(tags.map((tag) => Number(tag.value)))}
      max={MAX_TAGS}
      placeholder={placeholder}
      emptyMessage="No tags found"
    />
  );
};

import { useEffect, useState } from 'react';
import { MultiCombobox } from 'src/common/Form/MultiCombobox';
import type { SelectOption } from 'src/common/Form/types';
import { profilesService } from 'src/services/profilesService';
import { useDebouncedCallback } from 'use-debounce';

interface IProps {
  input: {
    value: string[];
    onChange: (v: string[]) => void;
  };
  placeholder?: string;
}

export const UserNameSelect = (props: IProps) => {
  const { input, placeholder } = props;
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState<SelectOption[]>([]);

  const loadOptions = async (inputVal: string) => {
    if (!inputVal) {
      setOptions([]);
      return;
    }

    const profiles = await profilesService.search(inputVal);
    const options = profiles
      .filter((x) => x.username)
      .map((x) => ({
        label: x.username!,
        value: x.username!,
      }));

    setOptions(options);
  };

  const debounceLoad = useDebouncedCallback((q: string) => loadOptions(q), 500);

  useEffect(() => {
    debounceLoad(inputValue);
  }, [inputValue]);

  const value = input.value?.length
    ? input.value.map((user) => ({
        value: user,
        label: user,
      }))
    : [];

  return (
    <MultiCombobox
      data-cy="UserNameSelect"
      options={options}
      placeholder={placeholder}
      value={value}
      onChange={(users) => input.onChange(users.map((user) => user.value))}
      onSearch={setInputValue}
      emptyMessage={inputValue ? 'No one found' : 'Search for people'}
    />
  );
};

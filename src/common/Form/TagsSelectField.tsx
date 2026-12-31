import type { FieldRenderProps } from 'react-final-form';
import { TagsSelect } from '../Tags/TagsSelect';

export const TagsSelectField = ({ input, ...rest }: FieldRenderProps<number[]>) => (
  <TagsSelect
    styleVariant="selector"
    placeholder="Select up to 4 tags"
    isForm={true}
    onChange={(tags) => input.onChange(tags)}
    value={input.value}
    {...rest}
  />
);

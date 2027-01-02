import type { FieldRenderProps } from 'react-final-form';
import { TagsSelect } from '../Tags/TagsSelect';

export const TagsSelectField = ({ input, id }: FieldRenderProps<number[]>) => (
  <TagsSelect
    id={id}
    placeholder="Select up to 4 tags"
    onChange={input.onChange}
    value={input.value}
  />
);

import { TagsSelect } from '../Tags/TagsSelect';

export const TagsSelectField = ({ input, ...rest }) => (
  <TagsSelect
    styleVariant="selector"
    placeholder="Select up to 4 tags"
    isForm={true}
    onChange={(tags) => input.onChange(tags)}
    value={input.value}
    {...rest}
  />
);

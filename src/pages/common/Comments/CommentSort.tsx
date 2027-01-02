import { OptionSelect } from 'src/common/Form/OptionSelect';
import { Flex } from 'theme-ui';
import type { CommentSortOption } from './CommentSortOptions';
import { CommentSortOptions } from './CommentSortOptions';

interface IProps {
  sortBy: CommentSortOption;
  onSortChange: (sortBy: CommentSortOption) => void;
}

export const CommentSort = ({ sortBy, onSortChange }: IProps) => {
  return (
    <Flex
      sx={{
        minWidth: '160px',
        flex: '0 0 auto',
        '@container (max-width: 600px)': {
          flex: '1 1 100%',
          minWidth: '100%',
        },
      }}
    >
      <OptionSelect
        data-cy="comment-sort-select"
        aria-label="Sort comments"
        options={CommentSortOptions.getOptions()}
        value={sortBy}
        onChange={(value) => onSortChange(value as CommentSortOption)}
        variant="soft"
        className="w-full"
      />
    </Flex>
  );
};

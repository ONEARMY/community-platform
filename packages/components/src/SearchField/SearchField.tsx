import { Box, Input } from 'theme-ui';
import { Icon } from '../Icon/Icon';

export type Props = {
  autoFocus?: boolean;
  placeHolder?: string;
  dataCy: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onClickSearch: () => void;
  onBack?: () => void;
  isExpanded?: boolean;
};

export const SearchField = (props: Props) => {
  const {
    autoFocus,
    isExpanded,
    dataCy,
    placeHolder,
    value,
    onChange,
    onClear,
    onClickSearch,
    onBack,
  } = props;

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Input
        autoComplete="on"
        autoFocus={autoFocus}
        name="rand-name"
        id="rand-id"
        variant="inputOutline"
        type="search"
        data-cy={dataCy}
        placeholder={placeHolder === undefined ? 'Search' : placeHolder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          ...(isExpanded && { paddingLeft: 7 }),
          ...(isExpanded && { height: '44px' }),
          paddingRight: 11,
          '::-webkit-search-cancel-button': {
            display: 'none',
          },
          '::-ms-clear': {
            display: 'none',
          },
        }}
      />
      <Box sx={{ left: 2, position: 'absolute', display: 'flex', alignItems: 'center' }}>
        {isExpanded && onBack && (
          <Icon
            sx={{
              display: 'flex',
              alignItems: 'center',
              marginRight: 1,
            }}
            glyph="arrow-back"
            onClick={onBack}
            size="17"
          />
        )}
      </Box>
      <Box
        sx={{
          right: 2,
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {value && (
          <Icon
            sx={{
              display: 'flex',
              alignItems: 'center',
              marginRight: 1,
            }}
            glyph="close"
            onClick={onClear}
            size="17"
          />
        )}
        <Icon
          sx={{
            display: 'flex',
            alignItems: 'center',
          }}
          glyph="search"
          onClick={onClickSearch}
          size="19"
        />
      </Box>
    </Box>
  );
};

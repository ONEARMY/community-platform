import type { ReactNode } from 'react';
import type { NavIcon } from 'src/pages/PageList';
import { Box, Flex, Text } from 'theme-ui';

interface IProps {
  icon: NavIcon;
  name: string;
  description: string;
  control: ReactNode;
  subContent?: ReactNode;
  index: number;
}

export const NotificationRow = ({
  icon: RowIcon,
  name,
  description,
  control,
  subContent,
  index,
}: IProps) => {
  return (
    <Flex
      sx={{
        borderRadius: 1,
        background: index % 2 === 0 ? 'white' : 'softblue',
        flexDirection: 'column',
        padding: 4,
        gap: 4,
      }}
    >
      <Flex sx={{ gap: 2, width: '100%', justifyContent: 'space-between' }}>
        <Flex sx={{ gap: 2, maxWidth: '80%' }}>
          <RowIcon aria-hidden="true" className="size-5 shrink-0" />
          <Box>
            <Text as="h4">{name}</Text>
            <Text sx={{ color: 'GrayText', fontSize: 2 }}>{description}</Text>
          </Box>
        </Flex>
        <Flex
          sx={{
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {control}
        </Flex>
      </Flex>

      {subContent}
    </Flex>
  );
};

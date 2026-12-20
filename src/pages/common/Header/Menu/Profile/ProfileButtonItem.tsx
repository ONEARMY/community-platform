import { Button } from 'oa-components';
import { Link } from 'react-router';
import { useReturnPath } from '@/hooks/use-return-path';

interface IProps {
  link: string;
  text: string;
  variant: string;
  small?: boolean;
}

export const ProfileButtonItem = ({ link, text, variant, small }: IProps) => {
  const returnPath = useReturnPath(link);
  return (
    <Link to={returnPath} style={{ minWidth: 'auto' }}>
      <Button type="button" variant={variant} small={small} data-cy={text.toLowerCase()}>
        {text}
      </Button>
    </Link>
  );
};

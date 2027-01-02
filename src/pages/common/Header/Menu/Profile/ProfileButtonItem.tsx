import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useReturnPath } from '@/hooks/use-return-path';

interface IProps {
  link: string;
  text: string;
}

export const ProfileButtonItem = ({ link, text }: IProps) => {
  const returnPath = useReturnPath(link);
  return (
    <Link to={returnPath} style={{ minWidth: 'auto' }}>
      <Button type="button" variant="outline" size="sm" data-cy={text.toLowerCase()}>
        {text}
      </Button>
    </Link>
  );
};

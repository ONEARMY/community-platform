import { Link } from 'react-router';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useReturnPath } from '@/hooks/use-return-path';

interface Props {
  displayName: string;
}

export const UserContactNotLoggedIn = ({ displayName }: Props) => {
  const signInPath = useReturnPath('/sign-in');
  const signUpPath = useReturnPath('/sign-up');
  return (
    <>
      <Alert variant="info" data-cy="UserContactNotLoggedIn">
        <AlertDescription className="text-left">
          <p>{displayName} would love to hear from you. Log in to send them a message.</p>
        </AlertDescription>
      </Alert>
      <div className="flex items-center gap-2">
        <Link
          to={signInPath}
          style={{
            textDecoration: 'underline',
            color: 'inherit',
          }}
        >
          <Button variant="secondary" size="lg" type="button">
            Log in
          </Button>
        </Link>
        <Link to={signUpPath}>
          <Button type="button" size="lg">
            Sign up
          </Button>
        </Link>
      </div>
    </>
  );
};

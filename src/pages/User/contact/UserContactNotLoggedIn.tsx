import { Button, ReturnPathLink } from 'oa-components';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Props {
  displayName: string;
}

export const UserContactNotLoggedIn = ({ displayName }: Props) => {
  return (
    <>
      <Alert variant="info" data-cy="UserContactNotLoggedIn">
        <AlertDescription className="text-left">
          <p>{displayName} would love to hear from you. Log in to send them a message.</p>
        </AlertDescription>
      </Alert>
      <div className="flex items-center gap-2">
        <ReturnPathLink
          to="/sign-in"
          style={{
            textDecoration: 'underline',
            color: 'inherit',
          }}
        >
          <Button variant="secondary" type="button">
            Log in
          </Button>
        </ReturnPathLink>
        <ReturnPathLink to="/sign-up">
          <Button type="button">Sign up</Button>
        </ReturnPathLink>
      </div>
    </>
  );
};

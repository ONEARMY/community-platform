import { Alert, AlertDescription } from '@/components/ui/alert';

interface IProps {
  isUserProfileContactable: boolean;
}

export const UserContactFormAvailable = ({ isUserProfileContactable }: IProps) => {
  return (
    <Alert variant="info">
      <AlertDescription className="text-left">
        {isUserProfileContactable ? (
          <p data-cy="UserContactForm-Available">People can contact you</p>
        ) : (
          <p data-cy="UserContactForm-NotAvailable">People can't contact you</p>
        )}
        <p>You can change this by editing your profile.</p>
      </AlertDescription>
    </Alert>
  );
};

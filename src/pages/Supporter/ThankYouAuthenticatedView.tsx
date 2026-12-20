import { useNavigate } from 'react-router';
import { ThankYouEmailPreferences } from './ThankYouEmailPreferences';

export const ThankYouAuthenticatedView = () => {
  const navigate = useNavigate();

  return <ThankYouEmailPreferences onDone={() => navigate('/settings')} />;
};

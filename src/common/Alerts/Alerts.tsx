import { UserAction } from '../UserAction';
import { AlertBanner } from './AlertBanner';
import { AlertIncompleteProfile } from './AlertIncompleteProfile';
import { AlertOrganisationModeration } from './AlertOrganisationModeration';
import { DialogUsernameNeedsChange } from './DialogUsernameNeedsChange';

export const Alerts = () => {
  return (
    <>
      <AlertBanner />
      <AlertOrganisationModeration />
      <UserAction loggedIn={<AlertIncompleteProfile />} loggedOut={null} />
      <UserAction loggedIn={<DialogUsernameNeedsChange />} loggedOut={null} />
    </>
  );
};

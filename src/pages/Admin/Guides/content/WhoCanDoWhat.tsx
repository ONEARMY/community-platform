import { Link } from 'react-router';
import { getGuideHref } from '../guides';

export function WhoCanDoWhat() {
  return (
    <>
      <p>
        Roles belong to one community. Someone can be an admin here and a normal member somewhere
        else.
      </p>

      <h2>The roles</h2>
      <dl>
        <dt>Admin</dt>
        <dd>
          Can do everything the other roles can, and use this admin area. What an admin publishes
          goes live straight away.
        </dd>
        <dt>Editor</dt>
        <dd>
          Writes and edits news. Can edit or delete anyone's remakes, and edit anyone's questions.
        </dd>
        <dt>Moderator</dt>
        <dd>
          Can ban people and edit anyone's questions. Can also see profiles that are still awaiting
          moderation.
        </dd>
        <dt>Research creator</dt>
        <dd>Can start new research.</dd>
      </dl>
      <p>Nobody with one of these roles can be banned.</p>

      <h2>Giving someone a role</h2>
      <p>
        Find the person in <Link to="/admin/profiles">Profiles</Link>. Choose Edit, then Access. The
        audit log shows who made the change.
      </p>
      <p>
        The change can take up to 10 minutes to show. Logging out and back in makes it show straight
        away.
      </p>
      <p>
        See what only a developer can do in{' '}
        <Link to={getGuideHref('not-in-the-app-yet')}>Not in the app yet</Link>.
      </p>
    </>
  );
}

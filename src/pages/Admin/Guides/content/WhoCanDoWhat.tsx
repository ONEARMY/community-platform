import { Link } from 'react-router';
import { getGuideHref } from '../guides';

export function WhoCanDoWhat() {
  return (
    <>
      <p>Everyone can edit and delete what they made. Roles let someone do more.</p>

      <h2>The roles</h2>
      <dl>
        <dt>Admin</dt>
        <dd>
          Can do everything the other roles can, and use this admin area. Can edit or delete
          anything people post. What an admin publishes goes live straight away.
        </dd>
        <dt>Editor</dt>
        <dd>Writes, edits and deletes news. Can edit or delete anyone's questions and remakes.</dd>
        <dt>Moderator</dt>
        <dd>
          Can ban people. Can edit or delete anyone's questions. Can also see profiles that are
          still awaiting moderation.
        </dd>
        <dt>Research creator</dt>
        <dd>Can start new research.</dd>
        <dt>Beta tester</dt>
        <dd>Sees new features while we're still testing them.</dd>
      </dl>
      <p>Admins, editors and moderators can read all news, with or without a badge.</p>

      <h2>Research</h2>
      <p>
        Each community chooses who can start research. Admins always can. Collaborators can edit the
        research and add updates. Only the author or an admin can delete it.
      </p>

      <h2>Who can't be banned</h2>
      <p>
        Admins, editors, moderators and research creators can't be banned. You can't ban yourself
        either.
      </p>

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

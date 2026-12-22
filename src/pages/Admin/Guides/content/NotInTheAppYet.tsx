import { Link } from 'react-router';
import { getGuideHref } from '../guides';

export function NotInTheAppYet() {
  return (
    <>
      <p>You won't find buttons for these. Ask a developer to do them for you.</p>

      <h2>Giving someone a role</h2>
      <p>
        Send the username and the role you want them to have.{' '}
        <Link to={getGuideHref('who-can-do-what')}>Who can do what</Link> explains each role.
      </p>

      <h2>Accepting a library project</h2>
      <p>
        Projects from members stay hidden from the library until they're accepted. You can{' '}
        <Link to="/admin/projects?status=awaiting-moderation">see which ones are waiting</Link>, but
        you can't accept them here.
      </p>
      <p>
        Send the developer a link to the project. The author isn't told when it's accepted, so send
        them a message.
      </p>

      <h2>Undoing a ban</h2>
      <p>
        Send the username, and say why the ban should be undone. Anything deleted with the ban may
        not come back.
      </p>
    </>
  );
}

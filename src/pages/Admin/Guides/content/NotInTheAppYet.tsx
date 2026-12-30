import { Link } from 'react-router';

export function NotInTheAppYet() {
  return (
    <>
      <p>You won't find buttons for these. Ask a developer to do them for you.</p>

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
      <h2>Choosing who can start research</h2>
      <p>
        Tell the developer which roles should be able to. If no roles are chosen, everyone who's
        logged in can start research.
      </p>
    </>
  );
}

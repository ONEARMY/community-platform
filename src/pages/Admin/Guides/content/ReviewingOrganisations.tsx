import { Link } from 'react-router';

export function ReviewingOrganisations() {
  return (
    <>
      <p>
        We check every new organisation before it goes live. Until you accept one, its profile and
        map pin stay hidden.
      </p>

      <h2>How to review one</h2>
      <ol>
        <li>
          Open <Link to="/admin/organisations">Organisations</Link>. It starts with the ones waiting
          for you.
        </li>
        <li>Choose the organisation's name to look at its profile.</li>
        <li>Go back, open the menu at the end of its row and choose Moderate.</li>
        <li>Pick a status, add feedback if it's needed, and save.</li>
      </ol>

      <h2>Which status to pick</h2>
      <dl>
        <dt>Accepted</dt>
        <dd>The profile and map pin go live.</dd>
        <dt>Improvements needed</dt>
        <dd>
          Something is missing or unclear. Say what to change, because they'll see your feedback.
        </dd>
        <dt>Rejected</dt>
        <dd>
          It isn't a fit for this community. Say why, in a friendly way. They'll see this feedback
          too.
        </dd>
        <dt>Awaiting moderation</dt>
        <dd>Nobody has reviewed it yet. Picking this puts it back in the queue.</dd>
      </dl>

      <h2>What happens when you save</h2>
      <ul>
        <li>The profile and the map pin change together.</li>
        <li>
          The organisation gets an email. We don't send one if you put it back in the queue, or if
          nothing changed.
        </li>
        <li>
          An organisation that needs improvements can edit its profile and save. That puts it back
          in the queue for you.
        </li>
      </ul>
    </>
  );
}

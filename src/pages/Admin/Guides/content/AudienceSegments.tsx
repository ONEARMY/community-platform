import { AUDIENCE_ACTIVE_WINDOW_DAYS } from 'oa-shared';
import { Link } from 'react-router';
import { audienceLabels } from 'src/pages/Admin/Audience/labels';

const { segmentNames } = audienceLabels;

export function AudienceSegments() {
  return (
    <>
      <p>
        <Link to="/admin/audience">Segments</Link> shows who is in your community. Every account is
        in one segment only.
      </p>

      <h2>The segments</h2>
      <p>We check these in order. An account goes into the first one it matches.</p>
      <ol>
        <li>
          <strong>{segmentNames.core}</strong>: admins, editors, moderators and beta testers.
        </li>
        <li>
          <strong>{segmentNames.members}</strong>: people with a paid membership, or with the PRO
          badge. Paused memberships count too. If someone cancels, they stay here until their end
          date.
        </li>
        <li>
          <strong>{segmentNames.active}</strong>: people who did something in the last{' '}
          {AUDIENCE_ACTIVE_WINDOW_DAYS} days. Any profile type other than Member is always here.
        </li>
        <li>
          <strong>{segmentNames.casual}</strong>: everyone else.
        </li>
      </ol>
      <p>
        The core team comes first, so the other numbers only show your community. Being a research
        creator doesn't put someone in the core team.
      </p>

      <h2>What counts as doing something</h2>
      <p>
        Sharing, editing, commenting, voting and sending a message all count. So do following
        something, downloading a file and changing your profile.
      </p>
      <p>Only visiting the site doesn't count.</p>

      <h2>Why communities look different</h2>
      <ul>
        <li>A community without paid memberships has no {segmentNames.members} segment.</li>
        <li>
          Some communities only have the Member profile type. There, {segmentNames.active} only
          counts the last {AUDIENCE_ACTIVE_WINDOW_DAYS} days.
        </li>
        <li>If messages are turned off, the message numbers are hidden.</li>
      </ul>

      <h2>Reading the numbers</h2>
      <p>
        We count again each time you open the page. We don't keep old numbers, so it can't show a
        change over time.
      </p>
    </>
  );
}

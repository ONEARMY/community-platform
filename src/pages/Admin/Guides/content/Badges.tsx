import { Link } from 'react-router';

export function Badges() {
  return (
    <>
      <p>
        <Link to="/admin/badges">Badges</Link> show next to people's names. Some also decide who can
        read members-only news. Check with the team before you change one.
      </p>

      <h2>What a badge can do</h2>
      <dl>
        <dt>Show who someone is</dt>
        <dd>People get a badge when they start a membership, or when we give them one.</dd>
        <dt>Limit news</dt>
        <dd>
          Tick "Can restrict news" and the badge shows up in the news form. Only people with that
          badge can read those posts.
        </dd>
        <dt>Include another badge</dt>
        <dd>
          "Grants Access To" lets people with one badge read another badge's news. For example, PRO
          can include everything a Member can read.
        </dd>
        <dt>Be on offer</dt>
        <dd>
          "Offered To" shows people a button to get the badge on their own profile. They also see a
          blurred preview of its news.
        </dd>
      </dl>
      <p>Admins, editors and moderators can read all news, with or without a badge.</p>

      <h2>Before you change one</h2>
      <ul>
        <li>
          You can't change a badge's name after you create it. You can change its display name.
        </li>
        <li>
          You can't delete a badge that's in use. That means people have it, news uses it, a
          membership is linked to it, or another badge includes it.
        </li>
        <li>Changes can take up to an hour to show everywhere.</li>
      </ul>
    </>
  );
}

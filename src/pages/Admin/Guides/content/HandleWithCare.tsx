import { Link } from 'react-router';
import { getGuideHref } from '../guides';

export function HandleWithCare() {
  return (
    <>
      <p>Most of the admin area is safe to explore. Take a moment before you use these.</p>

      <h2>Banning someone</h2>
      <p>
        A ban locks someone out of every community, not just this one. It can't be undone in the
        app. This community's audit log records who banned them.
      </p>
      <p>
        You can also choose to delete what they made. Everything is ticked to start with, so untick
        what you want to keep.
      </p>

      <h2>Messages</h2>
      <p>
        <Link to="/admin/messages">Messages</Link> between members are private. Only open them to
        deal with a report of abuse or spam.
      </p>

      <h2>Badges</h2>
      <p>
        <Link to="/admin/badges">Badges</Link> decide who gets members-only news and emails. Check
        with the team before you change one. Read more in the{' '}
        <Link to={getGuideHref('badges')}>Badges guide</Link>.
      </p>

      <h2>Exporting user data</h2>
      <p>
        An <Link to="/admin/users/export">export</Link> can include people's email addresses. Only
        download what you need. Read more in the{' '}
        <Link to={getGuideHref('exporting-user-data')}>Exporting user data guide</Link>.
      </p>

      <h2>Profile types</h2>
      <p>
        Some <Link to="/admin/profile-types">profile types</Link> are marked as a space. New
        profiles of that type go through organisation review before anyone can see them.
      </p>
    </>
  );
}

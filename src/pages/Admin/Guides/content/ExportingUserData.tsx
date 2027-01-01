import { Link } from 'react-router';

export function ExportingUserData() {
  return (
    <>
      <p>
        <Link to="/admin/users/export">Export</Link> turns the people in your community into a CSV
        file. You can open it in any spreadsheet app.
      </p>

      <h2>How to export</h2>
      <ol>
        <li>Choose who to include. Everyone is included until you change something.</li>
        <li>Check how many people match. The number updates as you go.</li>
        <li>Tick the fields you need. Each field becomes a column.</li>
        <li>Choose "Download CSV".</li>
      </ol>
      <p>Your choices are saved in the page's link. Bookmark it to come back to the same export.</p>

      <h2>Choosing who to include</h2>
      <p>Your filters work together, so people have to match all of them.</p>
      <dl>
        <dt>Profile type and badge held</dt>
        <dd>
          People match if they have any of the ones you tick. Tick "No badge" to include people
          without one.
        </dd>
        <dt>Last active</dt>
        <dd>
          Find people who did something recently, or who haven't for a while. Only visiting the site
          doesn't count.
        </dd>
        <dt>Joined</dt>
        <dd>The dates people signed up between. Both days are included.</dd>
        <dt>Only people we can contact</dt>
        <dd>
          Tick this before you email people. It leaves out anyone who unsubscribed, turned off
          contact on their profile or hasn't verified their email.
        </dd>
      </dl>

      <h2>The standard export</h2>
      <p>
        These are the fields that are ticked when you open the page. That's every field, until an
        admin saves a shorter list. "Standard export" ticks them again and clears your filters.
      </p>
      <p>
        "Save as standard export" changes the list for every admin in this community. It saves the
        fields, not the filters.
      </p>

      <h2>Looking after the file</h2>
      <ul>
        <li>
          Some fields are marked "Personal data", like email addresses. Only tick them if you need
          them.
        </li>
        <li>Only share the file with people who need it, and delete it when you're done.</li>
        <li>
          The file doesn't update. Download a new one each time, so you don't email someone who has
          since unsubscribed.
        </li>
        <li>
          Every export is logged. Export history shows the last 20, with who downloaded them and
          when.
        </li>
      </ul>
    </>
  );
}

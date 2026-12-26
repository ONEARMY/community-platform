import { Link } from 'react-router';
import { EmailGuide } from 'src/pages/News/EmailGuide';

export function EmailsWeSend() {
  return (
    <>
      <p>We send these emails for you. You only write two of them: news and the welcome email.</p>

      <h2>Accounts</h2>
      <ul>
        <li>
          <strong>Confirm sign-up</strong>, when someone creates an account.
        </li>
        <li>
          <strong>Link to log in</strong>, when someone asks to log in by email.
        </li>
        <li>
          <strong>Reset password</strong>, when someone asks for a new one.
        </li>
        <li>
          <strong>Confirm new address</strong>, when someone changes their email. It goes to the new
          address.
        </li>
      </ul>

      <h2>Community</h2>
      <ul>
        <li>
          <strong>New comment or reply</strong>, on something people follow or wrote.
        </li>
        <li>
          <strong>Research update</strong>, when research they follow has something new.
        </li>
        <li>
          <strong>Message</strong>, when another member writes to them.
        </li>
        <li>
          <strong>Organisation review</strong>, when an organisation applies and when you review it.
        </li>
      </ul>
      <p>
        People can turn off emails about comments, replies and research updates in their settings.
        They always get messages and organisation reviews.
      </p>

      <h2>News</h2>
      <p>
        News only goes to people with a badge, and to admins, editors and moderators. If a post is
        limited to some badges, only people with those badges get it.
      </p>
      <p>
        When you write news, you choose who can read it and how big the update is. Together they
        decide who gets what:
      </p>
      <div className="not-prose">
        <EmailGuide />
      </div>
      <p>
        People who turned off news emails never get one. You can also open this table from "Who gets
        what" in the news form.
      </p>
      <p>Send yourself a preview from the news form before you publish.</p>

      <h2>Welcome email</h2>
      <p>
        This one goes to new paying members only, not to everyone who signs up. You can write it in{' '}
        <Link to="/admin/settings/welcome-email">Welcome email</Link>.
      </p>
      <ul>
        <li>
          Type <strong>{'{name}'}</strong> where you want the member's name.
        </li>
        <li>If the subject or the body is empty, we don't send it.</li>
        <li>Use "Send test email to me" to check it first.</li>
      </ul>
    </>
  );
}

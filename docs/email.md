# Email

The platform sends email in two separate ways, and it helps to know which one you're dealing with:

- **Auth emails** (sign-up, magic link, password reset, email change) are sent by Supabase Auth, through our `send-email` edge function.
- **App emails** (notifications, news, messages, welcome and moderation emails) are sent by the app server, through `src/.server/resend.ts`.

Both use [Resend](https://resend.com) and [React Email](https://react.email) templates, with one Resend account shared by every tenant.

```
 Supabase Auth ── Send Email hook ──► edge fn: send-email ──┐
   (signup, login, recovery,           supabase/functions/   │
    email_change)                      send-email/_templates │
                                                             ├──► Resend ──► inbox
 App server ── sendEmail / sendBatchEmails ──────────────────┘
   (notifications, news, messages,     src/.server/resend.ts
    welcome, moderation)               src/.server/templates
```

## Every email we send

| Email | Sent when | Code | Template |
| --- | --- | --- | --- |
| Confirm sign-up | Someone signs up | `send-email` (`signup`) | `send-email/_templates/sign-up.tsx` |
| Magic link | Someone signs in by email link | `send-email` (`login`) | `magic-link.tsx` |
| Reset password | Someone asks to reset | `send-email` (`recovery`) | `reset-password.tsx` |
| Confirm new address | Someone changes their email (sent to the new address) | `send-email` (`email_change`) | `email-change-new.tsx` |
| New comment / reply | Someone comments on content you follow, or replies to you | `notificationEmailService.server.ts` | `src/.server/templates/instant-notification-email.tsx` |
| Research update | A research you follow gets a new update | `notificationEmailService.server.ts` | `instant-notification-email.tsx` |
| News | A news post is published with reach "important" or "all" | `notificationEmailService.server.ts` | `news-email.tsx` |
| News preview | Whoever is writing a news post sends themselves a preview from the form | `api.email-preview.ts` | `news-email.tsx` |
| Message | A member messages another member | `api.messages.tsx` | `ReceiverMessage.tsx` |
| Organisation application | An organisation applies, or an admin moderates it | `moderationEmailService.server.ts` | `organisation-application-email.tsx` |
| Welcome | Someone starts a paid membership (Stripe `invoice.payment_succeeded`, first invoice only) | `welcomeEmailService.server.ts` | `welcome-email.tsx` |

Despite its name, the **welcome email only goes to new paying members**, not to everyone who signs up. Admins write it at `/admin/settings/welcome-email`; `{name}` in the subject or body is replaced with the member's name. If the subject or body is empty, nothing is sent.

## Who gets notification and news emails

Notification emails go to people subscribed to the content, minus:

- the person who caused the notification
- anyone who has unsubscribed from all emails
- anyone who has turned off that kind of email (comments, replies or research updates) in their preferences
- addresses ending in `@example.com`, `@test.com` or `@resend.dev`

News emails go to badge holders and staff (all badge holders, or only those with the post's badges if it's restricted), filtered by each person's chosen reach: "important" posts go to people who chose important or all; "all" posts only to people who chose all.

Comment, reply and research update emails include the source item, author, relevant update and a reason specific to the recipient. The mute and unfollow links carry a signed code scoped to the recipient, tenant and subscription. They open a confirmation page and only remove the subscription when the recipient submits the form. Research comment emails unfollow the update that triggered the email; new research update emails unfollow the research. Author notifications link to email preferences.

Every notification and news email carries `List-Unsubscribe` headers. The link contains a code signed with `TOKEN_SECRET`, so people can unsubscribe in one click without signing in. **Changing `TOKEN_SECRET` breaks those links in every email already sent.**

Large sends go out in batches of 100, 200 ms apart, to stay under Resend's rate limit. They aren't awaited, so a failure is logged but doesn't fail the request that triggered it. The news preview is the exception: it waits, so the writer sees an error if it isn't sent.

## Tracking what happens to an email

Resend tells us what happened to each email, and we keep one row per email in the `emails` table.

```
 sendEmail / sendBatchEmails / send-email ── tags ──► Resend ── signed webhook ──► edge fn: resend-webhook ──► record_email_event() ──► emails
```

- **Every email is tagged** with its tenant, its `EmailCategory` and, where known, the recipient's profile and the content it's about. `tracking` is a required argument of `sendEmail` and `sendBatchEmails`. Resend sends the tags back with every event. Events without a tenant tag are ignored.
- **QA and production share one Resend account**, so both environments' webhooks receive every event. Each email is tagged with the Supabase project it was sent from (`supabase_project`, the first part of the Supabase URL), and `resend-webhook` ignores events from any other project.
- **Auth emails are tagged with the auth user instead of a profile**, because a sign-up email goes out before the profile exists. `record_email_event()` finds the profile when an event arrives, and fills it in on a later event if it isn't there yet.
- **`status` only moves forward**, in the order the `email_status` enum is declared, so repeated and late events can't move it back. A new status must go in the right place in that order.
- **`open_count` only counts an open later than `last_opened_at`**, so repeats aren't counted. Opens are a trend, not an exact count: some mail apps load the tracking pixel for everyone, others block it.
- **We don't keep the recipient's address**, only their profile. To find an address, look the email up in Resend by its `resend_id`.
- **Only the service role can read the table.** It has no RLS policies on purpose, because `tenant_isolation` would let anyone read who got which email.
- **An auth email from a domain missing from `hackyWayToGetTenantId` has no tenant tag**, so it isn't tracked.

Admins can see the totals at `/admin/emails`. To answer other questions:

| Question | Query |
| --- | --- |
| Delivered | count rows where `status BETWEEN 'delivered' AND 'complained'` |
| Opened (people) | count rows where `open_count > 0` |
| Opens (total) | `sum(open_count)` |
| Didn't arrive | count rows where `status IN ('bounced', 'failed')` |

To test it locally, set `RESEND_WEBHOOK_SECRET` (`whsec_` followed by any base64 text) in `supabase/.env`, serve the functions, then send a signed event. Pass the same email id again to move that email on:

```
RESEND_WEBHOOK_SECRET=<the same secret> bun scripts/send-resend-webhook.ts email.delivered <email id>
```

## Branding and sender

Each email is sent as `message_sign_off <email_from>`, with the logo, colours and links from that tenant's `tenant_settings` row (the welcome email can override the sender name).

The app knows the tenant from `TENANT_ID`. The edge function doesn't: it works it out from the host name in the email's redirect URL, using a map in `getTenantSettings.ts` (`hackyWayToGetTenantId`). A domain missing from that map gets the default One Army branding on its auth emails.

## Sending domains

Resend only sends from domains verified in the Resend account. Each tenant's `email_from` must use a verified domain, or every email from that tenant fails. Adding a domain means adding Resend's DNS records (SPF, DKIM) to that domain.

## Working on emails locally

**App emails** need `RESEND_API_KEY` in `.env.local`. Use a Resend test key, and send to yourself or to Resend's test addresses such as `delivered@resend.dev`. Note that notification emails skip `@resend.dev` addresses, so to test those, subscribe with a real address of your own.

Two emails have a built-in "send me a preview" button, which sends to your own address: the news form, and the admin welcome-email page.

**Auth emails** don't go through `send-email` locally, because the hook isn't configured in `supabase/config.toml`. Supabase catches them instead: open the local inbox at http://localhost:54324 to see them, with Supabase's default templates.

To work on `send-email` itself, see `supabase/README.md`: create `supabase/.env` with `RESEND_API_KEY`, `SEND_EMAIL_HOOK_SECRET` (anything) and `SIGN_WEBHOOK_LOCALLY=true`, run `supabase functions serve --env-file ./supabase/.env --no-verify-jwt`, and post to it with the example `curl`.

## Changing or adding an email

- **Changing copy or layout:** edit the template. App templates share `src/.server/templates/Layout.tsx`; auth templates share `send-email/_templates/layout.tsx`. Keep them looking alike.
- **Checking a change:** every email and email component has a story under Emails in the Platform UI Storybook (`bun run storybook:ui`). Update the story with the template. Storybook shows the email in a browser, so still send yourself a test to catch mail app quirks.
- **Changing an auth email:** edit the template, then deploy the function with `supabase functions deploy send-email --no-verify-jwt`. **This isn't part of the CircleCI deploy**, so a merged change does nothing until someone deploys the function.
- **Adding an app email:** call `sendEmail()` (one recipient) or `sendBatchEmails()` (many) from a server-side service, with a template in `src/.server/templates`. Use the tenant's sender (`messageSignOff <emailFrom>`). Add its category to `EmailCategory` in `shared/models/email.ts` and pass it as `tracking`. Pass an `idempotencyKey` if the trigger could fire twice (as the welcome email does with the Stripe invoice id). If it's a bulk or notification email, add unsubscribe headers like `notificationEmailService.server.ts` does.

## Production setup

- **Supabase Auth hook:** in the Supabase dashboard, Auth → Hooks → Send Email points at the `send-email` function. The hook's secret is the function's `SEND_EMAIL_HOOK_SECRET`.
- **Resend webhooks:** in the Resend dashboard, add one webhook for QA and one for production. Each points at its own `https://<project>.supabase.co/functions/v1/resend-webhook` and has its own signing secret. Both are subscribed to `email.sent`, `email.delivered`, `email.delivery_delayed`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained`, `email.failed` and `email.suppressed`. Deploy the function with `supabase functions deploy resend-webhook --no-verify-jwt`.
- **Function secrets:** `RESEND_API_KEY`, `SEND_EMAIL_HOOK_SECRET`, `RESEND_WEBHOOK_SECRET` and `PUBLISHABLE_KEY`. See [Environment variables](./environment-variables.md#supabase-edge-functions).
- **App:** `RESEND_API_KEY` is set as a Fly secret on each tenant's app.

## Troubleshooting

- **"Error sending confirmation email" on sign-up, but the email arrives.** Supabase Auth hooks time out after 5 seconds. If Resend is slow, the user sees an error even though the email was sent.
- **An auth email has the wrong branding.** The tenant's domain is missing from `hackyWayToGetTenantId`.
- **No emails at all from one tenant.** Check that its `email_from` domain is verified in Resend.
- **Someone isn't getting notification emails.** Check their preferences, `is_unsubscribed`, and whether their address matches one of the filtered test domains.
- **To see what Resend did with an email,** search for it in the Resend dashboard (all tenants are mixed together there).

> `docs/supabase.md` says the `resend` call in `send-email` isn't awaited. It is now (`await resend.emails.send(...)`), so a slow Resend is more likely to hit the 5-second timeout. That note should be updated.

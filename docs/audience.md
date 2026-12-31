# Audience segments

This page is for two readers. People running a community need to know what the segments on **Audience › Segments** mean. Developers need to know where the numbers come from.

> Draft: this describes how it works once the #5127 tickets are done.

## The segments

Every profile on a community goes into exactly one segment. The rules are checked in this order, and a profile goes into the first one it matches.

| # | Segment | Rule |
|---|---|---|
| 1 | **Core team** | Has the `admin`, `beta-tester`, `editor` or `moderator` role. |
| 2 | **Members** | Has a subscription that is active, paused, or set to end (until its end date), or holds the `pro` badge. A `past_due` subscription doesn't count. |
| 3 | **Active community** | Not a member, and either has a profile type other than `member`, or did something in the last 90 days (`last_active`; exactly 90 days counts). |
| 4 | **Casual community** | Everyone else. |

Core team is checked first, so team members never inflate the community numbers. `research_creator` on its own doesn't make someone core team.

### How communities differ

- **No membership tiers** (no rows in `stripe_tier_config`): there's no Members segment, and the rules renumber.
- **Only the Member profile type**: Active community is just "did something in the last 90 days".
- **`no_messaging` on**: messaging figures are hidden.

## Active, visited and the difference

A profile has two dates, both kept separately for each community, and both holding only the latest value:

| Field | Set when | Used for |
|---|---|---|
| `profiles.last_visited` | The app loads the logged-in user's profile (`/api/profile`), once per session or full page load. | "Visited recently" in Casual community. |
| `profiles.last_active` | The user does something, through `ProfileServiceServer.updateUserActivity()`. | Active community. |

### What counts as doing something

- Creating or editing projects, remakes, research, research updates and status, questions and news
- Adding, editing or deleting comments, and accepting an answer
- Useful votes and following content
- Sending a message, voting in a poll, downloading a file
- Reading notifications and changing notification settings
- Editing your profile, impact or map pin, choosing a username or changing profile type
- Applying as an organisation, starting a membership checkout, creating or linking an account after paying

### Adding a new action

If you add an API route where a user does something, call `updateUserActivity()` after it succeeds, and add it to the list above. Don't call it from loaders, or from requests the user didn't choose to make. Leave visits to `last_visited`.

`updateUserActivity()` matches on `auth_id`. It only touches the current community's profile because the request's client sends `x-tenant-id`, and the `tenant_isolation` policy applies. Don't call it with the admin client.

## Where the numbers come from

- `get_audience_segments()`: one row per profile on the current community, with its segment. Admins only.
- `get_audience_summary()`: counts per segment, and the total.
- `get_audience_details()`: the figures inside one segment. Each segment has its own function, such as `get_audience_active_details()`. Admins only. All counts cover the last 90 days unless the page says otherwise.
  - **Active community**: contributors created a question, project, research, research update or remake, or commented. Drafts and deleted content don't count. Quiet spaces have a profile type other than `member` and weren't active. An account with no profile type counts as `member`.
  - **Members**: someone with more than one subscription counts once, and an active one wins over a paused one. If a subscription has no tier, the tier badge they hold is used. Time without a username runs from the first payment, or from when the profile was created if no payment is saved.
  - **Casual community**: "Were active before" is anyone with a `last_active` date. "Get our emails" is anyone who hasn't unsubscribed from all emails, including people who never saved their preferences. Year joined shows this year and the two before, and groups everyone earlier into one row.
  - **Core team**: longest inactive first. More than 90 days, or never active, is highlighted.
- Membership status comes from `stripe_subscriptions`, with one row per membership. It isn't taken from badges, because paused members lose their tier badge.
  - `StripeAdminService.syncSubscription()` reads the current state from Stripe and saves it. It skips subscriptions that aren't memberships and have no row yet, such as abandoned checkouts. `api.stripe.webhook.ts` calls it when a subscription changes or a payment succeeds. `api.stripe.create-account.ts` and `api.stripe.link-account.ts` call it for people who paid before they had an account.
  - `status` is Stripe's own status. `active` (until `cancel_at`, if set) and `paused` count as Members. `past_due` is saved but doesn't count, because the payment failed.
  - `scripts/backfill-stripe-subscriptions.ts` adds subscriptions from before the webhook saved them. Run it once per community with `bun scripts/backfill-stripe-subscriptions.ts`.

Counts are worked out when the page loads.

## Snapshots

- `save_audience_snapshots()` runs every day at 00:05 (UTC) through `pg_cron`. It saves one row per community in `audience_snapshots`, with the result of `get_audience_summary()`. Running it again on the same day keeps the first row.

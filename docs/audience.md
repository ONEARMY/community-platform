# Audience segments

This page is for two readers. People running a community need to know what the segments on **Audience › Segments** mean. Developers need to know where the numbers come from.

> Draft: this describes how it works once the #5127 tickets are done.

## The segments

Every profile on a community goes into exactly one segment. The rules are checked in this order, and a profile goes into the first one it matches.

| # | Segment | Rule |
|---|---|---|
| 1 | **Core team** | Has the `admin`, `beta-tester`, `editor` or `moderator` role. |
| 2 | **Members** | Has a subscription that is active, paused, or set to end (until its end date), or holds the `pro` badge. |
| 3 | **Active community** | Not a member, and either has a profile type other than `member`, or did something in the last 90 days (`last_active`). |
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
- Membership status comes from `stripe_subscriptions`, with one row per membership. It isn't taken from badges, because paused members lose their tier badge.
  - `StripeAdminService.syncSubscription()` reads the current state from Stripe and saves it. It skips subscriptions that aren't memberships and have no row yet, such as abandoned checkouts. `api.stripe.webhook.ts` calls it when a subscription changes or a payment succeeds. `api.stripe.create-account.ts` and `api.stripe.link-account.ts` call it for people who paid before they had an account.
  - `status` is Stripe's own status. `active`, `paused` and `past_due` count as Members. `past_due` is included so a failed card doesn't drop someone while Stripe retries it.
  - `scripts/backfill-stripe-subscriptions.ts` adds subscriptions from before the webhook saved them. Run it once per community with `bun scripts/backfill-stripe-subscriptions.ts`.

Counts are worked out when the page loads.

## Snapshots

- `save_audience_snapshots()` runs every day at 00:05 (UTC) through `pg_cron`. It saves one row per community in `audience_snapshots`: the summary and the highlights. Running it again on the same day keeps the first row.
- `get_audience_change()` compares today's summary with the latest snapshot that is at least 30 days old. It returns how much each segment and the total changed, and nothing until a snapshot that old exists.


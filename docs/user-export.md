# User export

**Audience › Export** (`/admin/users/export`) lets admins download a CSV of the people on their community. It replaces the Retool workflow. Admins can read how to use it in the **Exporting user data** guide, in `src/pages/Admin/Guides/content/ExportingUserData.tsx`.

## How it works

1. **Who:** pick filters. They all apply together. The page shows how many people match. Everyone is included to start with: every profile type and badge is ticked, and the joined dates run from 2010 until today.
2. **What:** tick the fields you need. Each community has its own standard export, which is ticked to start with. **Standard export** ticks those fields again and clears the filters. **Save as standard export** makes the ticked fields the new standard for everyone on this community.
3. **Download:** the file is called `<tenant>-users-YYYY-MM-DD.csv`.

Filters and fields live in the URL, so a bookmark or link reopens the same export.

### Filters

| Filter | Rule |
| --- | --- |
| Profile type | Has any of the ticked types. All are ticked to start with, which includes everyone. Hidden if the community has only one. |
| Badge held | Holds any of the ticked badges, or holds none if **No badge** is ticked. All are ticked to start with, which includes everyone. Hidden if the community has no badges. |
| Last active | Active within N days, not active in the last N days, or never active (`profiles.last_active`). N is at most 36,500. You can't download until you enter a number. |
| Joined | Signed up between two dates, both included. Shows 2010 until today unless you change it. |
| Contactable | Email verified, not unsubscribed (no `notifications_preferences` row counts as subscribed), and `profiles.is_contactable` is true. |

There's no audience segment filter yet.

### Standard export

The standard export is a list of field keys in `tenant_settings.user_export_fields`, saved through `PUT /api/admin/settings`. Until a community saves one, it's every field. If every impact field is ticked, they're saved as one key, `impact`. It stands for all impact fields, so new years and metrics are included automatically. If only some are ticked, just those are saved. Saved keys that no longer exist, such as a removed impact metric, are skipped. If none are left, every field is used again. A download with no `fields` in the URL uses the standard export.

## Fields

Every field is defined once, in `EXPORT_FIELDS` in `src/pages/Admin/Users/Export/exportFields.ts`. The page and the CSV both read from it. CSV headers are the database name as `table.column`. Calculated fields use snake_case.

| Field | What it is |
| --- | --- |
| `profiles.id`, `profiles.username` | The profile. |
| `auth.users.email` | The email they log in with. |
| `auth.users.email_confirmed_at` | When they verified their email. Blank means not verified. |
| `profiles.created_at`, `profiles.last_active`, `profiles.country`, `profiles.total_views` | From the profile. |
| `profiles.last_visited` | The last time they opened the site while logged in. |
| `profiles.signup_source` | How they signed up: `sign_up` or `membership`. |
| `stripe_subscriptions.status`, `.first_paid_at`, `.pause_scheduled_at`, `.cancel_at` | From their latest subscription, by `updated_at`. Hidden unless the community has membership tiers (`stripe_tier_config`). |
| `membership_tier` | The badge name of their latest subscription's tier. Hidden like the subscription fields. |
| `map_pins.country`, `map_pins.moderation` | Their map pin. If they have more than one, the newest. |
| `profile_types.display_name` | Their profile type. |
| `projects_count`, `research_count`, `research_updates_count`, `questions_count` | Content they created. |
| `comments_count`, `remakes_count` | Comments, deleted ones included, and remakes they shared. |
| `projects_useful_votes`, `research_useful_votes`, `questions_useful_votes` | Useful votes on content they created. |
| `profile_tags.name`, `profile_badges.display_name` | Several values in one cell, separated by `; `. |
| `impact.<year>.<metric>` | One column for each year and impact metric, archived metrics included. Years run from the earliest year with data to this year. Years outside 2000 to 2039 are ignored. Hidden when impact is off or there are no metrics. The group starts closed on the page, because it can be long, but its fields are still ticked. |

Fields marked **Personal data** on the page identify a person. Only export them when you need them.

### Count rules

The counts match the old Retool query:

- Content counts include every row by `created_by`: drafts, deleted and unapproved content too.
- Useful vote counts include every vote on that content.

## Test data

The local seed (`bun run db:seed`) has people with different memberships, badges, impact and contact choices. See [Log in as a seeded person](./db-seeding.md#log-in-as-a-seeded-person).

The e2e seed has data for every field. `settings_workplace_new` has impact answers for 2021 to 2026. `settings_workplace_new` is the one account that can't be contacted. `demo_user` signed up through membership, has an active PRO subscription and a recent visit. `paused_member` has a paused subscription. `howto_creator` has a remake. The PRO badge is the seeded membership tier, so membership fields show.

## The CSV

- Starts with a byte-order mark, so Excel reads it as UTF-8.
- Quotes cells as RFC 4180 describes.
- Adds `'` before any text starting with `=`, `+`, `-` or `@`, so it can't run as a spreadsheet formula.
- Has no size limit. The API reads 1,000 profiles at a time, by `profiles.id`, and streams the file.

## The log

Every download writes a row to `user_export_logs`: who exported, when, the filters, the fields and how many people matched. It's written before any data is sent, so cancelled and failed downloads are logged too. If it can't be written, nothing downloads. The page shows the 20 most recent. Only the service role can read or write the table.

## Where the data comes from

- `get_user_export(tenant, filters, after_id, limit)`: one page of rows, with every field.
- `get_user_export_count(tenant, filters)`: the live count.
- `get_user_export_first_impact_year(tenant)`: the first year of impact columns.

All three are in `supabase/schemas/user_export.sql`, and only the service role can run them. The API is `api.admin.users.export.ts`, which needs an admin.

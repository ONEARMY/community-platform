# Supabase seeding

Start [local Supabase](./supabase.md#local-supabase-instance) and set `SUPABASE_API_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` using the values from `supabase status`. Then run:

```sh
bun run db:seed
```

The command clears the local application tables and recreates the seed accounts. It also creates the storage buckets for the `precious-plastic` tenant. You can run it again to restore the sample community. It only accepts a loopback Supabase API URL and uses the local Postgres port `54322`.

To reset the database and apply the migrations before seeding, run `bun run db:reset`.

## Log in as a seeded person

For a quick admin login, use `admin@seed.com` and the password `123456`. Every other seeded account uses the password `seed-local-password`.

| Email | Username | Profile type / roles | What it shows |
| --- | --- | --- | --- |
| `jere@seed.com` | `jere` | Member, `admin` | Community coordinator with full admin access |
| `alda@seed.com` | `alda` | Workspace, `research_creator`, PRO | Complete profile (website, donations, impact for two years, appointment policy) and active tier 3 membership |
| `sampath@seed.com` | `sampath` | Member | Tier 1 membership with a pause planned |
| `melisa@seed.com` | `melisa` | Member | Paused tier 2 membership |
| `galena@seed.com` | `galena` | Community point | Open visitor policy, tier 1 membership set to end, unsubscribed from emails |
| `veniamin@seed.com` | `veniamin` | Machine builder, `beta-tester` | Appointment visitor policy |
| `cortney@seed.com` | `cortney` | Member, `editor` | Content editor |
| `liana@seed.com` | `liana` | Member, `moderator` | Role granted after insert so `audit_log` records the change |
| `akrom@seed.com` | `akrom` | Collection point | Closed visitor policy, cannot be contacted |
| `mirzo@seed.com` | `mirzo` | Member | Has not visited for over a year (`casual` segment) |
| `viktor@seed.com` | `viktor` | Member | Blocked from messaging |
| `nadia@seed.com` | _(none)_ | Member | Just signed up, no username yet |
| `admin@seed.com` | `admin` | Member, `admin` | Quick admin login with the password `123456` |

## Edit the sample data

The seed inserts the values in `seed.ts` and `seed/` through `supabase-js` using the generated database types. Fields you omit use the database default, or stay empty if there is no default. Add the data in the fixtures and rerun `bun run db:seed` to see it locally.

## Academy pages

`seed/academy.json` holds nine pages from the [Precious Plastic Academy](https://onearmy.github.io/academy/), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The fixtures use lists for the original tables and load images from the old Academy. A tenth page, Content examples, shows sample page content.

`level` is the page's place in the menu, from 1 to 4. Leave it as `null` to keep a page out of the menu.

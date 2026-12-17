# Supabase seeding

This file describes how supabase seeding works.

## Snaplet

Snaplet is a tool used to seed mostly PostgresSQL databases. Read through their documentation to understand better how it works here: https://snaplet-seed.netlify.app/seed/getting-started/quick-start

To initialize snaplet:

```sh
bunx @snaplet/seed init
```

To sync snaplet (essentially generate snaplet models and docs from `seed.config.ts`):

> Note: every time the config file is changed, this command has to be ran.

```sh
bun run db:reset
```

Or if you need to run the commands separately:

```sh
bunx supabase db reset
bunx @snaplet/seed sync
bunx tsx seed.ts > seed.sql
bun run format
```

## What the seed contains

`seed.ts` creates one community, `precious-plastic`, with 40 people: the 10 named ones in `seed/profilesSeed.ts` and 30 more from `seed/variedSeed.ts`. The data varies so filters and exports have something to show:

- Join dates from 2015 to now, and a mix of recent, old and no activity.
- Every profile type. Spaces have impact answers for 2021 to 2026, with some years missing. Half store impact as a JSON string, as the app saves it.
- Some people signed up through membership, some can't be contacted, some haven't verified their email and some have unsubscribed.
- Subscriptions in every status (`active`, `paused`, `canceled`, `past_due`, `trialing`) across the three tiers.
- Comments on questions, some deleted, and remakes of projects.

The data is the same on every run, so screenshots and counts stay stable.

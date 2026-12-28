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

## Logging in as an admin

The seed creates an admin account for local development, with some reports already assigned to it in `/admin/reports`:

- Email: `admin@seed.com`
- Username: `admin`
- Password: `testing1234`

The other seeded accounts can't log in.

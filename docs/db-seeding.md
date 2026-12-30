# Supabase seeding

Start [local Supabase](./supabase.md#local-supabase-instance) and set `SUPABASE_API_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` using the values from `supabase status`. Then run:

```sh
bun run db:seed
```

The command clears the local application tables and recreates the seed accounts. It also creates the storage buckets for the `precious-plastic` tenant. You can run it again to restore the sample community. It only accepts a loopback Supabase API URL and uses the local Postgres port `54322`.

To reset the database and apply the migrations before seeding, run `bun run db:reset`.

## Log in as a seeded person

Log in with `jereerickson92@seed.com` and the password `seed-local-password`. The other seeded profiles use the same password and the email address `<username>@seed.com`.

## Edit the sample data

The seed inserts the values in `seed.ts` and `seed/` through `supabase-js` using the generated database types. Fields you omit use the database default, or stay empty if there is no default. Add the data in the fixtures and rerun `bun run db:seed` to see it locally.

## Academy pages

`seed/academy.json` holds nine pages from the [Precious Plastic Academy](https://onearmy.github.io/academy/), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Tables became lists, because the editor has no tables. Images load from the old Academy. A tenth page, Content examples, shows every element a page can contain.

`level` is the page's place in the menu, from 1 to 4. Leave it as `null` to keep a page out of the menu.

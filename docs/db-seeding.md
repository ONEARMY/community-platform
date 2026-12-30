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

## Academy pages

`.snaplet/academy.json` holds nine pages from the [Precious Plastic Academy](https://onearmy.github.io/academy/), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Tables became lists, because the editor has no tables. Images load from the old Academy. A tenth page, Content examples, shows every element a page can contain.

`level` is the page's place in the menu, from 1 to 4. Leave it as `null` to keep a page out of the menu.

# What is Supabase?

Supabase is an open source Firebase alternative, based on Postgres.

## Getting Started

### Local supabase instance

To install the supabase locally, follow https://supabase.com/docs/guides/local-development/cli/getting-started?queryGroups=platform&platform=windows
Installing as a dev dependency doesn't always work well, so it is recommended to install for your OS.

Install Docker Desktop.

Make sure you have the docker app open.

Run `supabase start` (Ensure you run it on the project folder root.)

Run `supabase status`

Create a .env.local file at the project root (same level as .env) and fill in the keys with values from the command above:

```
SUPABASE_API_URL=<API URL>
SUPABASE_KEY=<Authentication Key - Publishable>
SUPABASE_SERVICE_ROLE_KEY=<Authentication Key - Secret>
```

Run `bun run db:seed` to run the DB migration scripts and update your local database schema. You will have to run this again whenever there are DB schema changes. For more in-depth seeding, please check [Seeding](./db-seeding.md).

Now you can start the project with `bun start`.
To sign-up locally, you can get the email confirmation link at http://localhost:54324/monitor

### Updating local supabase

https://supabase.com/docs/guides/local-development/cli/getting-started?queryGroups=platform&platform=macos#updating-the-supabase-cli

### Using online Supabase free version

#### Create your Supabase instance

You can also use the online Supabase free version.
For this, create your Supabase account at https://supabase.com and create a new project.
Install the Supabase CLI : https://supabase.com/docs/guides/local-development/cli/getting-started

#### Link your Supabase instance and push the db schema

First, connect to the Supabase CLI using `supabase login`.
Get your project-id from your Supabase project, you can find it in the project settings general section.
Now from the project root, run `supabase link --project-ref your-project-id`.
Finally, push your schema using `supabase db push`.

To finish you should fill the .env.local file with the values from the "Data API" section of your project settings:

```
SUPABASE_API_URL=<API URL>
SUPABASE_KEY=<Authentication Key - Publishable>
SUPABASE_SERVICE_ROLE_KEY=<Authentication Key - Secret>
```

## Migrations

We use Supabase Declarative Schemas. The files in `/supabase/schemas` are the source of truth, and migrations are generated from them. Never write a migration without changing a schema file first.

For every database change:

1. Change the schema file in `/supabase/schemas`. Use one file per feature: add to the feature's file, or create a new one for a new feature.
2. Generate the migration from the schema files:
   `supabase db diff --file [migration_name]`
3. Apply it to your local database:
   `supabase migration up --local`
4. Regenerate the TypeScript types in `shared/database.types.ts`:
   `bun run db:types`
5. For a new table with a `tenant_id`, add it to the tables Cypress clears in `packages/cypress/cypress.config.ts`.

A pull request that adds or changes a migration must also change a file in `/supabase/schemas`.

## Running Cypress Tests

Running cypress tests locally will use the local database, while running on CI will use the QA database.
For each test run, a new tenant_id is generated, which has a few benefits:

- ensures no conflicts between parallel test runs
- easier to cleanup
- if the data isn't cleaned for some reason, it won't affect other runs
  For each test file, there should be a `before` and `after` block to, respectively, seed and clean the database.

Create a .env.local file at the packages/cypress folder
```
SUPABASE_API_URL=<API URL>
SUPABASE_KEY=<Authentication Key - Publishable>
SUPABASE_SERVICE_ROLE_KEY=<Authentication Key - Secret>
```

All done! Tests will use your local database. More info about how it works below.

## Supabase Edge Functions

Currently used for customizing Auth Emails.
Supabase Auth Hooks have a timeout of 5 seconds which can easily be exceeded. To reduce the risk, the `resend` call is not awaited.
If it is exceeded, the user gets an error on the UI, but still receives the email and can continue his flow.
Haven't managed to run the functions locally yet (contributions welcome!).

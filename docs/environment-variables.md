# Environment variables and secrets

Configuration for the platform lives in five places. This page lists each variable, what reads it and where it's set.

| Where | What goes there | Who reads it |
| --- | --- | --- |
| `.env` / `.env.local` | Local development values | The app, when you run `bun start` |
| Fly secrets and `fly-*.toml` | Runtime values for each tenant's app | The app server in production |
| Build secrets | Values baked into the client bundle at build time | Vite (`VITE_*`) |
| Supabase vault | Per-tenant secrets, stored as `NAME:tenant-id` | `getSecret()` in `secretsService.server.ts` |
| Supabase function secrets | Values for the edge functions | `send-email`, `resend-webhook`, `cleanup-pending-uploads` |

> **Client vs server.** Anything prefixed `VITE_` ends up in the browser bundle. Never put a secret in a `VITE_` variable.

## App server (runtime)

These are read by the Node server (`process.env`). In production, CircleCI sets them as Fly secrets on every deploy (the "Set Server Secrets" step in `.circleci/config.yml`), taking the values from that tenant's CircleCI context.

| Variable | Required | What it does |
| --- | --- | --- |
| `TENANT_ID` | Yes | Which community this app serves, e.g. `precious-plastic`. Sent as the `x-tenant-id` header on every Supabase request, so RLS only returns this tenant's rows. Also names the storage buckets (`<tenant>` and `<tenant>-documents`). See [Tenants](./tenants.md). |
| `SUPABASE_API_URL` | Yes | The Supabase project URL. Also added to the CSP in `server.js`. |
| `SUPABASE_KEY` | Yes | The Supabase anon/publishable key, used for normal user requests. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Bypasses RLS. Used for admin tasks (banning, looking up emails, reading the vault). Server only. |
| `TOKEN_SECRET` | Yes | Signs the roles cookie (`rolesCookie.server.ts`) and the unsubscribe codes in notification emails (`tokens.server.ts`). Changing it logs nobody out, but **every unsubscribe link in emails already sent stops working**. |
| `RESEND_API_KEY` | For email | Sends app emails (notifications, news, messages, welcome and moderation emails). Without it, sends fail and are logged. |
| `DISCORD_WEBHOOK_URL` | No | Posts new research updates to Discord. Skipped when unset. |
| `DISCORD_MEMBERSHIP_WEBHOOK_URL` | No | Posts membership events from Stripe to Discord. Skipped when unset. |
| `GEO_BLOCK_EXTRA_COUNTRIES` | No | Comma-separated country codes to block from payments, on top of the built-in list. Handy for testing geo-blocking from your own country. See [Stripe](./stripe.md#6-geo-blocking-optional). |
| `NODE_ENV` | Set for you | `production` in the Fly configs. Turns on production logging and turns off development stubs (e.g. Stripe stub prices). |
| `PORT` | No | Port for the server. `3000` in `.env` and the Dockerfiles; falls back to `3456` for CI. |
| `WS_URLS` | Local only | Comma-separated WebSocket URLs added to the CSP, so Vite's hot reload can connect (`localhost:24678`). |
| `FLY_APP_NAME` | Set by Fly | On preview apps, used to build links as `https://<app>.fly.dev` instead of the tenant's `site_url`. |

## Build time (`VITE_*`)

These are read through `import.meta.env` (see `src/config/config.ts`) and fixed when the app is built. In production, CircleCI passes them to `flyctl deploy` as `--build-secret`s.

| Variable | What it does |
| --- | --- |
| `VITE_BRANCH` | `production` or `preview`. `isProductionEnvironment()` checks it to turn on Sentry and caches such as the tenant settings and the Academy. Also set in each `fly-*.toml`. |
| `VITE_SENTRY_DSN` | Where Sentry sends errors. Only used when `VITE_BRANCH` is `production`. |
| `VITE_SITE_VARIANT` | Set to `test-ci` for Cypress runs (in CI and `packages/cypress/.env`). `isTestEnvironment()` checks it. |

## Supabase vault (per tenant)

Secrets that differ between tenants are kept in the Supabase vault, named `NAME:tenant-id` (for example `STRIPE_SECRET_KEY:precious-plastic`). `getSecret()` looks in the vault first, then falls back to a plain environment variable with the same `NAME`, which is how you set them locally in `.env.local`. Values are cached for an hour.

| Secret | Required | What it does |
| --- | --- | --- |
| `TURNSTILE_SITE_KEY` | No | Cloudflare Turnstile on sign-in, sign-up, reset-password and email confirmation. Falls back to Cloudflare's "always passes" test key. |
| `STRIPE_SECRET_KEY` | For payments | See [Stripe](./stripe.md). |
| `STRIPE_PUBLISHABLE_KEY` | For payments | See [Stripe](./stripe.md). |
| `STRIPE_WEBHOOK_SECRET` | For payments | See [Stripe](./stripe.md). |

`project_url` is also stored in the vault, without a tenant suffix. The `cleanup-pending-uploads` cron job reads it to call its edge function.

## Supabase edge functions

Set these as function secrets in Supabase (or in `supabase/.env` locally). See [Email](./email.md) for how `send-email` fits in.

| Variable | Used by | What it does |
| --- | --- | --- |
| `RESEND_API_KEY` | `send-email`, `resend-webhook` | Sends auth emails. `resend-webhook` only needs it to create the Resend client. |
| `RESEND_WEBHOOK_SECRET` | `resend-webhook` | Verifies that requests come from Resend. Use the signing secret Resend shows for the webhook (`whsec_...`). |
| `SEND_EMAIL_HOOK_SECRET` | `send-email` | Verifies that requests come from the Supabase Auth hook. Use the value Supabase gives you (`v1,whsec_...`). |
| `SIGN_WEBHOOK_LOCALLY` | `send-email` | `true` locally, so the function signs requests itself. Never set it in production. |
| `PUBLISHABLE_KEY` | `send-email` | Used to read `tenant_settings` for the email branding. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | all | Provided by Supabase automatically. |

## CI only

| Variable | Where | What it does |
| --- | --- | --- |
| `FLY_API_TOKEN` | CircleCI `fly-deploy` context, GitHub secrets | Lets CI deploy to Fly. |
| `MAXMIND_ACCOUNT_ID`, `MAXMIND_LICENSE_KEY` | CircleCI `fly-deploy` context | Downloads the GeoLite2 database used for geo-blocking (once a day, shared by all deploys). |
| `CIRCLECI_CANCEL_TOKEN` | CircleCI `cancel-main-runs` context | A CircleCI personal API token. Lets a new run on `main` cancel older ones. |
| `PREVIEW_DB_PASSWORD`, `PREVIEW_PROJECT_ID` | GitHub secrets | The Supabase project used by PR preview apps. |

## CircleCI contexts

Each production deploy job pulls from three contexts. The tenant context holds the runtime values above for that tenant.

| Context | Used for |
| --- | --- |
| `fly-deploy` | Fly token, MaxMind keys |
| `supabase-deploy` | Shared Supabase values |
| `community-platform-production` | Precious Plastic (`community-platform-pp`) |
| `project-kamp-production` | Project Kamp (`community-platform-pk`) |
| `fixing-fashion-prod` | Fixing Fashion (`community-platform-ff`) |
| `e2e-tests` | Cypress runs |
| `release-context` | Creating the GitHub release |
| `cancel-main-runs` | Cancelling older runs on `main` |

## PR preview apps

Preview apps (`.github/workflows/pr-preview-fly-deploy.yml`) are deployed when a PR has the `Review allow-preview ✅` label. They always run as `precious-plastic` against the preview Supabase project, and get a fresh random `TOKEN_SECRET` each time. They don't get Discord webhooks, Stripe or a Sentry DSN.

## Adding a new variable

1. Read it in one place (a service or `config.ts`), not scattered across files.
2. If it's a per-tenant secret, use `getSecret()` and the vault rather than a new Fly secret.
3. Add it to the deploy step in `.circleci/config.yml` and to the right contexts, or production won't have it.
4. Add it to the preview workflow if previews need it.
5. Add a row to this page.

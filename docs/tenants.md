# Tenants

One codebase runs several communities: Precious Plastic, Project Kamp and Fixing Fashion. Each one is a **tenant**. This page explains how a tenant is put together and how it's configured.

For why we chose this design, see [Multi-tenant in Technical Decisions](./technical-decisions.md#multi-tenant).

## How a tenant is put together

Every tenant shares one Supabase project and one database, but gets its own Fly app.

```
 community.preciousplastic.com     community.projectkamp.com     community.fixing.fashion
              │                              │                              │
   Fly: community-platform-pp     Fly: community-platform-pk     Fly: community-platform-ff
   TENANT_ID=precious-plastic     TENANT_ID=project-kamp         TENANT_ID=fixing-fashion
              └──────────────────────────────┼──────────────────────────────┘
                                             ▼
                          One Supabase project (shared auth, one schema)
                          RLS: tenant_id = x-tenant-id header
```

- **`TENANT_ID`** is the key. The app sends it as the `x-tenant-id` header on every Supabase request. Every tenant-owned table has a `tenant_id` column and a `tenant_isolation` RLS policy that compares the two, so each app only sees its own rows.
- **Logins are shared.** There's one Supabase Auth, so one account works on every community. Profiles are per tenant: the same person has a separate profile (and separate roles) on each site.
- **Settings live in the database**, in one `tenant_settings` row per tenant: site name, URL, email sender, colours, which modules are on, and so on.
- **Files live in two storage buckets** per tenant: `<tenant-id>` (public images) and `<tenant-id>-documents` (private downloads).
- **Per-tenant secrets** (Stripe, Turnstile) live in the Supabase vault as `NAME:<tenant-id>`. See [Environment variables](./environment-variables.md#supabase-vault-per-tenant).

## What's in `tenant_settings`

The full list is in `supabase/schemas/tenant_settings.sql`. The main ones:

| Column | What it's for |
| --- | --- |
| `tenant_id` | Must match the app's `TENANT_ID` exactly. |
| `site_name`, `site_name_short`, `site_description` | Shown in the header, page titles, the web manifest and emails. |
| `site_url` | The public URL. Used for links in emails and redirects. |
| `site_image`, `site_favicon` | Logo and favicon. |
| `email_from`, `message_sign_off` | Emails are sent as `message_sign_off <email_from>`. The domain of `email_from` must be verified in Resend. See [Email](./email.md). |
| `supported_modules` | Comma-separated: any of `library,map,research,academy,questions,news`. Leave empty for all of them. |
| `hidden_modules` | Modules that work but aren't in the navigation. |
| `no_messaging` | Turns off member-to-member messages. |
| `color_primary`, `color_accent` (and their `_hover`), `color_secondary` | The theme. Admins can change these later at `/admin/settings/theme`. |
| `library_heading`, `academy_resource`, `profile_guidelines`, `questions_guidelines` | Copy and links shown on those pages. |
| `organisation_signup_description`, `organisation_activity` | Copy for the organisation sign-up flow. |
| `create_research_roles` | Which roles may start research, e.g. `{admin,research_creator}`. |
| `show_impact` | Shows the impact section on profiles. Admins turn it on or off at `/admin/settings/impact`. |
| `impact_metrics` | The impact figures spaces can report, in display order. Highlighted ones show at the top. Edited at `/admin/settings/impact`. |
| `grow_photos`, `share_message` | The grow page's photos (up to six, phones show the first three) and the message on its share card. Edited at `/admin/settings/grow`. |
| `social_site_title` | The title of a shared community link. Leave it empty to use `site_name`. Edited at `/admin/settings/link-previews`. |
| `social_site_image` | The picture for shared links, for pages without their own. Leave it empty to use the first grow photo, then `site_image`. The crop is saved in the address, as `?crop=x,y,width,height` in fractions of the picture. Edited at `/admin/settings/link-previews`. |
| `social_site_description` | The text under a shared link, for pages without their own description. Leave it empty to use `site_description`. Edited at `/admin/settings/link-previews`. |
| `pwa_icons` | Install icons. Either null or all five sizes. See [PWA Setup](./pwa-setup.md). |
| `ga_tracking_id` | Google Analytics, if the tenant uses it. |
| `donation_settings` | Default copy and image for donations. |

The app caches these settings for an hour per server in production. Changes made through the admin pages clear the cache on that server. Changes made directly in the database can take up to an hour to show everywhere.

## Running a different tenant locally

`bun run db:seed` creates one tenant, `precious-plastic`, with its buckets and settings (see `seed.ts`). That matches `TENANT_ID=precious-plastic` in `.env`.

To try another tenant locally, insert a second `tenant_settings` row and buckets with a different id (copy what `seed.ts` does), set `TENANT_ID` to it in `.env.local` and restart. You'll start with an empty community, signed in with the same account.

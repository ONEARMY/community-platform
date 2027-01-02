# Supabase seeding

Start [local Supabase](./supabase.md#local-supabase-instance) and set `SUPABASE_API_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` using the values from `supabase status`. Then run:

```sh
bun run db:seed
```

The command clears the local application tables and recreates the seed accounts. It also creates the storage buckets for the `precious-plastic` tenant. You can run it again to restore the sample community. It only accepts a loopback Supabase API URL and uses the local Postgres port `54322`.

To reset the database and apply the migrations before seeding, run `bun run db:reset`.

## Log in as a seeded person

Log in with `jere@seed.com` (admin) and the password `seed-local-password`. Every seeded account uses the same password.

| Email | Username | Profile type / roles | What it shows |
| --- | --- | --- | --- |
| `jere@seed.com` | `jere` | Member, `admin` | Community coordinator with full admin access |
| `alda@seed.com` | `alda` | Workspace, `research_creator`, PRO | Accepted organisation with a complete profile (website, donations, impact for two years, appointment policy) and active tier 3 membership |
| `sampath@seed.com` | `sampath` | Member | Tier 1 membership with a pause planned |
| `melisa@seed.com` | `melisa` | Member | Paused tier 2 membership |
| `galena@seed.com` | `galena` | Community point | Open visitor policy, tier 1 membership set to end, unsubscribed from emails |
| `veniamin@seed.com` | `veniamin` | Machine builder, `beta-tester` | Appointment visitor policy |
| `cortney@seed.com` | `cortney` | Member, `editor` | Content editor |
| `liana@seed.com` | `liana` | Member, `moderator` | Role granted after insert so `audit_log` records the change |
| `akrom@seed.com` | `akrom` | Collection point | Closed visitor policy, cannot be contacted |
| `mirzo@seed.com` | `mirzo` | Member | Has not visited for over a year (`casual` segment) |
| `viktor@seed.com` | `viktor` | Member | Blocked from messaging |
| `ines@seed.com` | `ines` | Workspace | Organisation awaiting moderation |
| `tomek@seed.com` | `tomek` | Machine builder | Organisation that needs improvements, with feedback |
| `pelletdepot@seed.com` | `pelletdepot` | Workspace | Rejected organisation, with feedback |
| `nadia@seed.com` | _(none)_ | Member | Just signed up, no username yet |

## Follow the story

1. Alda shares her sheet press in the library. Sampath and Galena each add a remake.
2. Sampath's sheets warp, so he asks a question. He accepts Melisa's answer.
3. Melisa shares a cooling rack. Alda tests it with her and writes research updates.
4. Cortney shares the result as news, with a poll on what to test next.
5. Viktor joins to advertise his shop. His project and organisation are rejected, and his question is deleted.

6. People talk about it all: comments and replies on the press, private messages, invite links and downloads of the drawings.

Dates are relative to the day you run the seed.

| To see | Open |
| --- | --- |
| Drafts | A project, research and a research update by `alda`, a question by `sampath`, news by `cortney` |
| Deleted posts | The admin lists for projects, research, questions and news. Choose "Deleted" in Filter |
| Projects waiting for moderation, needing improvements or rejected | The admin project list: one each by `akrom`, `sampath` and `viktor` |
| Research with no updates, one and several | "What do collection points really receive?", "Holding a sheet press at a steady heat" and "Keeping HDPE sheets flat as they cool" |
| Complete and archived research | "Holding a sheet press at a steady heat" and "Removing label glue with cold water" |
| A question with no answers, some answers and an accepted answer | "How do you photograph a step with moving parts?", "Which bottle caps should we turn away?" and "Why do my HDPE sheets warp when they cool?" |
| News for members only | "Members' visit to the Valencia workshop" |
| Two map pins close together | `jere` and `galena` in Lisbon |
| A long discussion with replies, over twelve weeks | The comments under "Build a sheet press from a bottle jack", and the second page of the admin comment list |
| A deleted comment, and a deleted comment with replies | Viktor's adverts under the cooling rack and the sheet press |
| Messages, including ones from a blocked account | The admin message list |
| Notifications | Log in as `alda` |
| Invite codes and shares | The admin ambassador and share pages. `veniamin`'s code is inactive |
| Downloads | The drawings of the sheet press |

## Edit the sample data

Each area has its own file in `seed/`: people, projects, research, questions, news and academy pages. `activity.ts` holds the comments, messages, invite codes, shares and downloads, and makes the follows and notifications that come from the comments. `content.ts` holds the map pins, categories and tags. The seed inserts the values in `seed.ts` and `seed/` through `supabase-js` using the generated database types. Fields you omit use the database default, or stay empty if there is no default. Add the data in the fixtures and rerun `bun run db:seed` to see it locally.

## Academy pages

`seed/academy.json` holds nine pages from the [Precious Plastic Academy](https://onearmy.github.io/academy/), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The fixtures use lists for the original tables and load images from the old Academy. A tenth page, Content examples, shows sample page content.

`level` is the page's place in the menu, from 1 to 4. Leave it as `null` to keep a page out of the menu.

# Admin and moderation

This page is for two readers: people running a community, who need to know what each admin screen does, and developers, who need to know how roles and moderation work underneath.

## Roles

Roles are stored per tenant in `profiles.roles`, so someone can be an admin on one community and a normal member on another.

| Role | What it lets you do |
| --- | --- |
| `admin` | Everything below, plus the whole admin area at `/admin`. Content an admin publishes is accepted straight away, without moderation. |
| `editor` | Create and edit news (including its polls), edit or delete anyone's remakes, edit anyone's questions. |
| `moderator` | Ban members, edit anyone's questions, see profiles that are still awaiting moderation. |
| `research_creator` | Start new research (if the tenant lists it in `create_research_roles`, which it does by default). |
| `beta-tester` | See features that are still behind `AuthWrapper roleRequired={UserRole.BETA_TESTER}`. |
| `subscriber` | Defined, but nothing checks it at the moment. |

Admins, editors and moderators count as **staff**: they get news emails even for posts limited to certain badges, and they can't be banned.

### Giving someone a role

There's no screen for this yet. Users can't change their own roles (the `protect_profile_roles` trigger blocks it), so an admin sets them in the database as the service role:

```sql
update profiles set roles = array_append(roles, 'moderator')
where tenant_id = 'precious-plastic' and username = 'their-username';
```

Roles are cached in a signed cookie for up to 10 minutes, so the change can take that long to apply. Signing out and in again applies it straight away.

### Checking a role in code

Server-side, use the middleware in `src/middleware/requireRole.server.ts`: `requireRole` / `requireAnyRole` for pages, `requireRoleApi` / `requireAnyRoleApi` for `api.*` routes. The whole `/admin` area is gated once, in `_.admin.tsx`, with `requireRole(UserRole.ADMIN, ...)`. Admin API routes (`api.admin.*`) each gate themselves with `requireRoleApi(UserRole.ADMIN)`.

Showing or hiding buttons in the UI is separate and reads `profile.roles` from the profile store. **Hiding a button isn't a permission check**; always gate the route too. See [Role Checks](./technical-decisions.md#role-checks).

## Moderation

Several kinds of content carry a moderation status (`shared/models/moderation.ts`):

| Status | Meaning |
| --- | --- |
| `awaiting-moderation` | Submitted, not reviewed yet |
| `improvements-needed` | Sent back with feedback. Feedback is required. |
| `rejected` | Turned down. Feedback is required. |
| `accepted` | Live |

What goes through moderation:

| Content | Moderated? | How |
| --- | --- | --- |
| **Organisations** (profiles whose type is a "space") | Yes | Admins review them at `/admin/organisations`. See below. |
| **Map pins** | Only for organisations | A member's pin is accepted straight away. An organisation's pin follows its profile: it appears on the map once the organisation is accepted. |
| **Library projects** | Yes | Published projects from non-admins start as `awaiting-moderation` and **don't appear in the library list until accepted** (their author can still see them). See the gap below. |
| **Research, questions, news** | No | Questions and news are accepted when published. |

### Moderating an organisation

1. An organisation signs up through `/sign-up/organisation`. Its profile and map pin start as `awaiting-moderation`, and it gets a "your application is in" email.
2. An admin opens `/admin/organisations`, picks it and chooses a status. "Improvements needed" and "Rejected" need feedback, which the organisation sees.
3. Saving updates the profile and the map pin together, and emails the organisation (unless the status is back to awaiting moderation, or nothing changed).
4. An organisation sent back with "improvements needed" can edit its profile and resubmit, which puts it back in the queue.

### Gap: Accepting library projects

There's no admin control for library project moderation yet (see the `TODO: needs admin page created` on `canModerate` in `src/utils/helpers.ts`). `/admin/projects` shows each project's status but can't change it. Until there's a screen, an admin changes `projects.moderation` in the database, and the author isn't notified.

## The admin area

Everything here is at `/admin` and needs the `admin` role. Most screens are tables for finding things, with links through to the live page.

A black strip at the top shows that you're in the admin area. The community's name and **Home** both open the admin home page, and **Back to site** leaves. Below it, the header shows the admin sections instead of the site's pages. On a phone they're at the bottom of the screen, and they scroll sideways if they don't fit. The sidebar shows the pages of the section you're in. Pages where nothing can be changed have an eye there, and say **View only** under their title. **Organisations** shows how many are waiting for a review.

**Content**, **Activity** and **Settings** open on their own **Overview**, with a card for each page. A card says what the page is for and shows one useful fact. The section name in the breadcrumb leads back to it.

Every screen has a line under its title that says what it's for. Hover over a moderation status, or tab to it, to see what it means.

### Home

`/admin` counts what needs attention: organisations to review, and library projects awaiting moderation. Each count opens the list it counts.

### Audience

| Screen | What it's for |
| --- | --- |
| **Overview** (`/admin/users`) | How many members there are of each profile type, and how many hold each supporter badge. |
| **Segments** (`/admin/audience`) | Every account, sorted into core team, members, active community or casual community. Counts are worked out when the page loads. See [Audience segments](./audience.md). |
| **Onboarding** (`/admin/onboarding`) | How many new members complete each step of the checklist on the news page. Counts members who joined since it started on 17 December 2026, without organisations. |
| **Supporters** (`/admin/supporters`) | Paying members, with their email and tier. |
| **Ambassadors** (`/admin/ambassadors`) | Every member with an ambassador code, with how often they shared their link and how often it was opened. It doesn't count new supporters yet. |
| **Organisations** (`/admin/organisations`) | The organisation moderation queue (above). Searchable by name or username. |
| **Profile types** (`/admin/profile-types`) | The kinds of profile members can choose (e.g. workspace, member). A type marked as a space goes through organisation moderation. |
| **Badges** (`/admin/badges`) | Profile badges and who they're for. See [Badges](./badges.md) before changing these. |
| **Impact** (`/admin/settings/impact`) | The yearly figures spaces can report about their work, their order, and which ones are highlighted. |

### Content

| Screen | What it's for |
| --- | --- |
| **Overview** (`/admin/content`) | How many of each kind of content there are, and how many projects are awaiting moderation. Drafts and deleted items aren't counted. |
| **News** (`/admin/news`) | Every post with its author, state, status, views, comments and poll. |
| **Projects** (`/admin/projects`) | Every project with its state, moderation status, views, remakes and comments. Filter by moderation status in the Filter menu. |
| **Remakes** (`/admin/remakes`) | Every remake and the project it's of. Filter by the project's state. |
| **Research** (`/admin/research`) | Every research with its state, updates, collaborators and useful votes. |
| **Questions** (`/admin/questions`) | Every question with its state, status and views. |
| **Map pins** (`/admin/map-pins`) | Every pin with its location, profile type and moderation status. |
| **Categories** (`/admin/categories`) | Categories for each content type. |
| **Tags** (`/admin/tags`) | Tags members can add. |

News, Projects, Research, Questions and Remakes show only published items at first. Open **Filter** to see drafts or deleted items too. Remove the **State: Published** chip to see everything. Choose **Reset to default** to go back. The count beside Filter shows how many items match, such as "8 of 13". A deleted draft counts as deleted. The filter is kept in the address, so you can share it. For example, `?state=published,draft` or `?state=all`.

### Academy

| Screen | What it's for |
| --- | --- |
| **Academy page** (`/admin/academy`) | The title and content of the new Academy page, which only beta testers and admins can see. |

### Activity

| Screen | What it's for |
| --- | --- |
| **Overview** (`/admin/activity`) | What happened in the last 7 days. Messages are only counted, never shown. |
| **Comments** (`/admin/comments`) | Every comment with its state. You can edit or delete a comment here. Deleted comments are hidden until you choose them in Filter. |
| **Messages** (`/admin/messages`) | Every member-to-member message, with sender and receiver. **These are private messages**, so they stay hidden until you choose **Show messages**. Only open them to deal with a report of abuse or spam. |
| **Notifications** (`/admin/notifications`) | How many notifications went out each week by type, and how many were read. A notification is read once the member opens it or chooses **Mark all read**. |
| **Shares** (`/admin/shares`) | How often members share their link from the grow page, how often those links are opened, and the 10 members whose links are opened most. |
| **Audit log** (`/admin/audit-log`) | Every change to a profile's status, feedback, type and roles, with who made it. Newest first, and searchable. |

### Settings

| Screen | What it's for |
| --- | --- |
| **Overview** (`/admin/settings`) | What's set now, such as the theme colours and whether the banner is on. |
| **Colour theme** (`/admin/settings/theme`) | The site's primary, accent and secondary colours. |
| **Banner** (`/admin/banners`) | A message across the top of every page, with an optional link. |
| **News CTA** (`/admin/settings/news-cta`) | The box shown to non-members on members-only news: title, body, image and a "How does it work?" link. |
| **Welcome email** (`/admin/settings/welcome-email`) | The email new paying members get. Use `{name}` for their name. "Send test email to me" sends it to you. See [Email](./email.md). |
| **Grow** (`/admin/settings/grow`) | The grow page (`/grow`), where members invite a friend: its photos and the message on its share card. |

Settings are cached for up to an hour per server in production. Saving from an admin screen clears the cache on the server you're using, so another server may show the old value for a while.

### Guides for Admins

Short pages at `/admin/guides` for admins who aren't developers. They're the same for every community and live in the code, in `src/pages/Admin/Guides`. When you change how something works, check whether its guide needs to change too.

**Emails we send** shows the email guide: who gets an email, a notification or a preview for each kind of news post. Anyone writing news can open the same guide from **Who gets what** in the news form, without access to the admin area. Its text is in `shared/models/emailGuide.ts`.

To add a guide, add it to `guides.ts` and write its content in `Guides/content`. The menu, the sidebar, the list of guides and the tab title pick it up.

## Adding an admin screen

1. Add a route `src/routes/_.admin.<name>.tsx`. It sits under `_.admin.tsx`, so it's already admin-only. In the loader, check every Supabase result for an `error`, including each result from `Promise.all`. Throw the error before using the data. Export `AdminLoadError` as the route `ErrorBoundary`. Only show an empty state when the request succeeds.
2. Put the page in `src/pages/Admin/<Name>/` and use `Pagination` from `@/components/ui/pagination` for long tables.
3. Add it to the section it belongs to in `src/pages/Admin/adminSections.ts`. The header menu, the sidebar, the breadcrumb and the tab title all come from that list. Add it to the matching table above too. If nothing can be changed on the screen, set `isViewOnly`. In Content, Activity and Settings, also give it a `description` and add its fact to the section's index page, such as `ContentIndexPage`.
4. Start the page with `AdminPageHeader`, and give it a one-line description. If something isn't possible or finished yet, say so in its `note`.
5. Any API route it writes to must gate itself with `requireRoleApi(UserRole.ADMIN)`. The page being admin-only doesn't protect the API.
6. Add a Cypress test that signs in as an admin and checks the page loads. Put it in the folder of its section, such as `packages/cypress/src/integration/admin/activity/`.

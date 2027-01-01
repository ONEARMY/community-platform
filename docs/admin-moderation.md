# Admin and moderation

This page is for two readers: people running a community, who need to know what each admin screen does, and developers, who need to know how roles and moderation work underneath.

## Roles

Roles are stored per tenant in `profiles.roles`, so someone can be an admin on one community and a normal member on another.

| Role | What it lets you do |
| --- | --- |
| `admin` | Can do everything the other roles can, and use the whole admin area at `/admin`. Can edit or delete anything people post. Content an admin publishes is accepted straight away, without moderation. |
| `editor` | Write, edit and delete news (including its polls). Edit or delete anyone's questions and remakes. |
| `moderator` | Ban members. Edit or delete anyone's questions. See profiles that are still awaiting moderation. |
| `research_creator` | Start new research if the tenant lists this role in `create_research_roles`. |
| `beta-tester` | See features that are still behind `AuthWrapper roleRequired={UserRole.BETA_TESTER}`. |
| `subscriber` | Defined, but nothing checks it at the moment. |

Everyone can edit and delete what they made.

Admins, editors and moderators count as **staff**: they can read all news, with or without a badge, and they get news emails even for posts limited to certain badges.

The community chooses which roles can start research with `create_research_roles`. Admins can start research whenever the community settings are available. If `create_research_roles` is null or an empty list, this intentionally allows every signed-in member to start research. If the community settings cannot be read, or the list contains only invalid role names, starting research is unavailable. Collaborators can edit the research and add updates. Only the author or an admin can delete it.

Admins, editors, moderators and research creators can't be banned. Research creators are protected from banning even though they aren't staff. Nobody can ban themselves.

### Giving someone a role

Click the person's name on any admin page (or find them in `/admin/profiles`), choose **Edit**, then **Access**. Saving asks you to confirm, and the audit log records who made the change.

Nobody can write to `profiles.roles` directly: the `protect_profile_roles` trigger blocks every logged-in user, admins included. The screen calls the `set_profile_roles` database function instead, as the logged-in admin. It checks the caller is an admin of the same community, and it keeps their name for the audit log. The service role can still change roles, but the audit log then has no name.

Roles are cached in a signed cookie for up to 10 minutes, so the change can take that long to apply. Signing out and in again applies it straight away.

### Checking a role in code

The rules for questions, research, news, projects, remakes, comments and banning live in `src/utils/permissions.ts`, for example `canEditQuestion(user, question)`. Pages, API routes, services and UI buttons all use these functions, and pass its role lists to `requireAnyRole` and `requireAnyRoleApi`.

Server-side, use the middleware in `src/middleware/requireRole.server.ts`: `requireRole` / `requireAnyRole` for pages, `requireRoleApi` / `requireAnyRoleApi` for `api.*` routes. The whole `/admin` area is gated once, in `_.admin.tsx`, with `requireRole(UserRole.ADMIN, ...)`. Admin API routes (`api.admin.*`) each gate themselves with `requireRoleApi(UserRole.ADMIN)`.

Showing or hiding buttons in the UI uses the same functions in `src/utils/permissions.ts` with the profile from the profile store. **Hiding a button isn't a permission check**; always gate the route too. See [Role Checks](./technical-decisions.md#role-checks).

## The user panel

Clicking a person's name on any admin page opens a side panel over the page you are on. It opens in view mode, with their account, membership, profile, space, access, email and sharing details, and their news notifications. **Edit** switches to the form, and saving returns to view mode. The panel links to their live profile and to their changes in the audit log. Deleted people show as plain text.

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

A black strip at the top shows that you're in the admin area. The community's name and **Home** both open the admin home page, and **Back to site** leaves. Below it, the header shows the admin sections instead of the site's pages. On a phone they're at the bottom of the screen, and they scroll sideways if they don't fit. The sidebar shows the pages of the section you're in. Academy has only one page, so it has no sidebar. Pages where nothing can be changed have an eye there, and say **View only** under their title. **Organisations** shows how many are waiting for a review.

**Content**, **Activity** and **Settings** open on their own **Overview**, with a card for each page. A card says what the page is for and shows one useful fact. The section name in the breadcrumb leads back to it.

Every screen has a line under its title that says what it's for. Hover over a moderation status, or tab to it, to see what it means.

### Home

`/admin` counts what needs attention: organisations to review, and library projects awaiting moderation. Each count opens the list it counts.

Below that, it shows:

- **This week:** new accounts, new posts, comments and shares from the last 7 days, next to the 7 days before. Each number opens its page. Posts are news, projects, research, questions and remakes. Drafts, deleted posts and projects that aren't accepted don't count.
- **Latest:** the five newest posts, with links to the live pages.
- **Shortcuts:** write news, change the banner and read the guides.

These numbers and posts come from `/api/admin/home`, which the page asks for after it has loaded. That way they never hold back what needs attention.

### Audience

| Screen | What it's for |
| --- | --- |
| **Overview** (`/admin/users`) | Totals for accounts, new accounts in 30 days, supporters and organisations to review; new accounts each week for 12 weeks; onboarding steps; profile types; supporters by tier. |
| **Segments** (`/admin/audience`) | Every account, sorted into core team, members, active community or casual community. Counts are worked out when the page loads. See [Audience segments](./audience.md). |
| **Onboarding** (`/admin/onboarding`) | How many new members complete each step of the checklist on the news page. Counts members who joined since it started on 17 December 2026, without organisations. |
| **Profiles** (`/admin/profiles`) | Every profile, with its email, last sign in, roles, profile type and badges. Searchable by name, username or email. **Edit** opens a panel to change the profile, its space details and its roles, ban the person, and see the notifications they got. The panel's **Activity** tab lists what they posted, including drafts and deleted items, and counts the messages they sent without showing them. See [Editing a profile](#editing-a-profile). |
| **Supporters** (`/admin/supporters`) | Paying members, with their email and tier. |
| **Ambassadors** (`/admin/ambassadors`) | Every member with an ambassador code, with how often they shared their link and how often it was opened. It doesn't count new supporters yet. |
| **Organisations** (`/admin/organisations`) | The organisation moderation queue (above). Searchable by name or username. |
| **Export** (`/admin/users/export`) | Download a CSV of users. Filter who to include, tick the fields you need, and see who exported before. See [User export](./user-export.md). |
| **Profile types** (`/admin/profile-types`) | The kinds of profile members can choose (e.g. workspace, member). A type marked as a space goes through organisation moderation. |
| **Badges** (`/admin/badges`) | Profile badges and who they're for. See [Badges](./badges.md) before changing these. |
| **Impact** (`/admin/settings/impact`) | The yearly figures spaces can report about their work, their order, and which ones are highlighted. |

#### Editing a profile

- Only what you change is saved.
- Changing a member to a space sends it to moderation, so the profile is hidden until it's accepted in **Organisations**. Changing a space to a member takes it out of moderation and updates its map pin.
- Badges that Stripe sets can't be changed here, because Stripe would overwrite them.
- Someone's email can't be changed here.
- **Notifications** lists what the person got in the app, newest first, and starts with news. Deleted content stays in the list without a link. It doesn't say whether an email was sent.
- A ban can't be undone here. You can't ban yourself or anyone with a protected role. Every ban is recorded in the audit log.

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

News, Projects, Research, Questions and Remakes show only published items at first. Open **Filter** to see drafts or deleted items too. Remove the **State: Published** chip to see everything. On News, Projects, Research and Questions you can also choose one **Category**. Choose **Reset to default** to go back. The count beside Filter shows how many items match, such as "8 of 13". A deleted draft counts as deleted. The filter is kept in the address, so you can share it. For example, `?state=published,draft`, `?state=all` or `?category=12`.

### Academy

| Screen | What it's for |
| --- | --- |
| **Academy pages** (`/admin/academy`) | Every page in the new Academy, and the menu that holds them. Drag a page to move it, or use its actions menu. Moves are saved straight away and can be undone. Pages under the short dash aren't in the menu. Save a page as a draft until it's ready, then publish it. **Unpublish** turns a published page back into a draft. Only admins see drafts. Only beta testers and admins see published pages. If someone else saves a page while you're editing it, your save is refused so theirs isn't lost. |

### Activity

| Screen | What it's for |
| --- | --- |
| **Overview** (`/admin/activity`) | What happened in the last 7 days. Messages are only counted, never shown. |
| **Comments** (`/admin/comments`) | Every comment with its state. You can edit or delete a comment here. Deleted comments are hidden until you choose them in Filter. |
| **Messages** (`/admin/messages`) | Every member-to-member message, with sender and receiver. **These are private messages**, so they stay hidden until you choose **Show messages**. Only open them to deal with a report of abuse or spam. |
| **Notifications** (`/admin/notifications`) | How many notifications went out each week by type, and how many were read. A notification is read once the member opens it or chooses **Mark all read**. |
| **Emails** (`/admin/emails`) | How many of our emails were delivered, opened or didn't arrive, by week and by type, and for the 10 latest news emails. See [Email](./email.md#tracking-what-happens-to-an-email). |
| **Shares** (`/admin/shares`) | How often members share their link from the grow page, how often those links are opened, and the 10 members whose links are opened most. |
| **Audit log** (`/admin/audit-log`) | Every ban, and every change to a profile's status, feedback, type and roles, with who made it. Newest first, and searchable. |

### Settings

| Screen | What it's for |
| --- | --- |
| **Overview** (`/admin/settings`) | What's set now, such as the theme colours and whether the banner is on. |
| **Colour theme** (`/admin/settings/theme`) | The site's primary, accent and secondary colours. |
| **Banner** (`/admin/banners`) | A message across the top of every page, with an optional link. |
| **News CTA** (`/admin/settings/news-cta`) | The box shown to non-members on members-only news: title, body, image and a "How does it work?" link. |
| **Welcome email** (`/admin/settings/welcome-email`) | The email new paying members get. Use `{name}` for their name. "Send test email to me" sends it to you. See [Email](./email.md). |
| **Grow** (`/admin/settings/grow`) | The grow page (`/grow`), where members invite a friend: its photos and the message on its share card. The first photo is also the picture for shared links to pages without their own. |

Settings are cached for up to an hour per server in production. Saving from an admin screen clears the cache on the server you're using, so another server may show the old value for a while.

### Guides for Admins

Short pages at `/admin/guides` for admins who aren't developers. They're the same for every community and live in the code, in `src/pages/Admin/Guides`. When you change how something works, check whether its guide needs to change too.

**Emails we send** shows the email guide: who gets an email, a notification or a preview for each kind of news post. Anyone writing news can open the same guide from **Who gets what** in the news form, without access to the admin area. Its text is in `shared/models/emailGuide.ts`.

To add a guide, add it to `guides.ts` and write its content in `Guides/content`. The menu, the sidebar, the list of guides and the tab title pick it up.

## Adding an admin screen

1. Add a route `src/routes/_.admin.<name>.tsx`. It sits under `_.admin.tsx`, so it's already admin-only. In the loader, check every Supabase result for an `error`, including each result from `Promise.all`. Throw the error before using the data. Export `AdminLoadError` as the route `ErrorBoundary`. Only show an empty state when the request succeeds.
2. Put the page in `src/pages/Admin/<Name>/` and use `Pagination` from `@/components/ui/pagination` for long tables. In the loader, use `getAdminPagination` from `src/utils/adminPagination` to read the page, calculate the query range and count total pages. Use `usePageHref` to retain filters in pagination links.
3. Add it to the section it belongs to in `src/pages/Admin/adminSections.ts`. The header menu, the sidebar, the breadcrumb and the tab title all come from that list. A section with a single page has no sidebar or breadcrumb. Add it to the matching table above too. If nothing can be changed on the screen, set `isViewOnly`. In Content, Activity and Settings, also give it a `description` and add its fact to the section's index page, such as `ContentIndexPage`.
4. Use `ConfirmModal` from `@/components/ui/confirm-modal` for destructive actions, with `confirmVariant="destructive"`. Keep the actions disabled while the delete request runs with `isSubmitting`.
5. Start the page with `AdminPageHeader`, and give it a one-line description. If something isn't possible or finished yet, say so in its `note`.
6. Any API route it writes to must gate itself with `requireRoleApi(UserRole.ADMIN)`. The page being admin-only doesn't protect the API.
7. Add a Cypress test that signs in as an admin and checks the page loads. Put it in the folder of its section, such as `packages/cypress/src/integration/admin/activity/`.

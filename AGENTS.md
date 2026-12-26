# AGENTS.md

Rules for AI coding agents working in this repository. Humans: see [CONTRIBUTING.md](./CONTRIBUTING.md).

Follow these exactly. PRs that ignore them are closed without review.

## Before you start

- Work on **one** issue, and only an issue that is **assigned to you**. Do not open unsolicited PRs.
- Do not touch files unrelated to that issue. No drive-by refactors, no reformatting, no dependency bumps.
- Work on a new branch off `main`, named for the issue (for example `test/admin-comments`). Never work directly on `main`.

## Setup

Requires [Bun 1.4.4](https://bun.sh/docs/installation) and a [local Supabase instance](./docs/supabase.md).

```
bun install
bun start          # app on http://localhost:3000
```

## Before opening a PR

```
bun run format     # biome, required
bun run test:unit  # required
```

E2E (Cypress) runs in CI. Do not run it locally unless asked. When asked, follow [Running specs headless locally](./packages/cypress/README.md#running-specs-headless-locally). Before writing or changing e2e tests, read [Writing tests](./packages/cypress/README.md#writing-tests).

## UI changes: show what changed

If your PR changes what people see, run the app and look at it on desktop and at 375px. Then attach **one screenshot of the result**, cropped to the part that changed.

Add more only when one of these applies:

- **Before:** you changed the look of something that already existed. Skip it for new UI and text-only changes.
- **Mobile (375px):** you added a page, or changed layout, spacing or sizing. Skip it for the admin area.
- **Storybook:** you changed `src/components/ui/`. Use this instead of an app screenshot, not as well as one.
- **Recording:** the change is movement or interaction, which a still can't show.

If nothing looks different (refactors, logic, tests), write "No UI change".

A PR that changes what people see and has no screenshot will be closed.

## Storybook (`src/components/ui/`)

Storybook is the design reference for this library, not just a dev harness. Keep it in step with the code, in the **same PR**. This applies to changes anywhere in the app, not only under `src/components/ui/`:

- **New or changed component:** add or update its `*.stories.tsx`, following the [story checklist](./src/components/ui/README.md#story-checklist).
- **Changed app code that a `Patterns/` or `Layouts/` story mirrors:** update that story to match. Each story's description names the code it mirrors, such as `Header` in `src/pages/common/Header`. Search the stories for the file or component name you changed.
- **New UI in `src/pages/` built from `src/components/ui/`, shown in more than one place:** add a `Patterns/` story for it, following [Adding a pattern](./src/components/ui/patterns/introduction.mdx).
- **New page built from `src/components/ui/`, including a new admin or settings page:** add a `Layouts/` story for it, following [Adding a layout](./src/components/ui/layouts/introduction.mdx). This applies even when the page is used in only one place.
- **Changed a token in `src/styles/ui-globals.css`:** update the matching page in `src/components/ui/docs/foundations/`.
- **Added a tenant, or a new tenant colour:** add it to `.storybook/tenants.ts`.
- **Changed a component used in a `Patterns/` or `Layouts/` story:** check that story. Include a screenshot of it only if it looks different.
- **Changed or added an email template or email component:** update its story in the `Emails/` group, and include a Storybook screenshot in the PR.

`bun run test:unit` checks that every component has stories in a known sidebar group and that every colour token is documented. Fix the failure; do not add to the allowlist to get around it.

## Writing the PR

- Use the template. Do not delete its sections or rewrite it in your own format.
- Keep the description short, **under 400 words**. Say what changed and why (why only if not already in context). Nothing else.
- No summaries of your own reasoning, no changelog of your process, no restating the diff, no emoji headings you invented.
- Link the issue: `Closes #123`.

## Designing

Read [docs/design-guidance.md](./docs/design-guidance.md) before designing or changing anything people see: a page, a pattern, a component or a ticket.

## Interface text

Read [docs/tone-of-voice.md](./docs/tone-of-voice.md) before writing or changing any text people see: labels, buttons, headings, placeholders, toasts, errors, empty pages, emails.

- **Put text where it reads most easily.** See [Where text lives](./docs/tone-of-voice.md#where-text-lives).
  - Used in more than one file with the same meaning: put it in a `labels.ts` and import it.
  - Used once: write it inline where it's used.
  - Used more than once in one file: put it in a constant at the top of that file.
  - Longer than a sentence: keep it inline where it's used, so it reads as prose.
- Follow [Words we use](./docs/tone-of-voice.md#words-we-use) exactly: "log in" not "sign in", "map pin" not "location", "organisation" not "organization", "project" not "guide".
- Sentence case, UK spelling, no emoji, no slang. Sentences under 15 words.
- Match the energy to the moment with [Tone by situation](./docs/tone-of-voice.md#tone-by-situation). Errors say what happened and how to fix it. Deletes ask a question and say what it means.
- **Tests check text differently by type.** Unit tests import the label when the text is in a `labels.ts`, like `getByText(listing.noQuestions)`, and use the literal text otherwise. E2E tests check the exact text people see, like `cy.contains('No questions yet. Ask the first one!')`.
- If you change copy that a unit or e2e test looks for, update the test in the same PR.

## Code style

See the [style guide](./CONTRIBUTING.md#-style-guide). In short:

- Biome formats and lints. Match surrounding code.
- **Do not add code comments.** The codebase is deliberately comment-free.
- Simple, self-documenting code. Avoid deep nesting, prop-drilling, and unnecessary abstractions.
- Extend existing functions rather than adding near-duplicates.

## Which UI library

New work uses `src/components/ui/` (shadcn / Base UI, Tailwind v4). `packages/components` (theme-ui) is legacy and migrated opportunistically. Read [src/components/ui/README.md](./src/components/ui/README.md) before adding or migrating a component.

## Layout

- `src/routes` — app and API routes
- `src/pages` — one folder per platform feature
- `src/services` — client- and server-side service layer
- `src/components/ui` — current component library
- `packages/components` — legacy component library
- `packages/cypress` — e2e tests
- `shared` — shared types

## Admin pages

Follow [Adding an admin screen](./docs/admin-moderation.md#adding-an-admin-screen). Add each page to the section it belongs to in `src/pages/Admin/adminSections.ts`. Pages that change the whole site, such as Colour theme and Grow, go in **Settings**.

## Database changes

Follow [Migrations](./docs/supabase.md#migrations) for every change to the database.

- Change the schema file in `supabase/schemas` first, then generate the migration from it. Never write a migration without its schema change.
- Regenerate `shared/database.types.ts` with `bun run db:types`. Do not edit it by hand.

## Security

Database access is server-side only. Secrets live server-side on fly.io. Never add a client-side DB call or commit a secret.

## Cypress

[Cypress](https://www.cypress.io/) is a next generation front end testing tool built for the modern web. We address the key pain points developers and QA engineers face when testing modern applications.

[Best practices to be followed](https://docs.cypress.io/guides/references/best-practices)

### Folder Structure

- `scripts`: Contains scripts necessary to run the tests.
  - `paths.ts`: Stores all the paths needed to execute the tests.
  - `start.ts`: Script to automate the process of running end-to-end (E2E) tests using Cypress CI and Manual
- `src`: Contains the source code for the Cypress project.
  - `data`: Holds index.ts which is responsible for managing data.
  - `fixtures`: Stores data, images, and files used in the tests.
  - `integration`: Contains spec.ts files which hold the actual test scripts.
  - `plugins`: Contains Cypress plugins.
  - `support`: Contains support files for Cypress tests.
    - `db`: database scripts related(seed, clear, query, delete)
    - `commands.ts`: Defines general custom Cypress commands.
    - `commandsUI.ts`: Defines UI-related custom Cypress commands.
    - `commandsAdmin.ts`: Defines commands for admin panel tables and dialogs.
    - `customAssertions.ts`: Contains custom Cypress assertions.
    - `hooks.ts`: Defines Cypress hooks.
    - `index.ts`: Index file for exporting all plugins.
    - `rules.ts`: Contains rules for Cypress.
  - `utils`: Holds utility functions for the Cypress project.

### Test data SEED

The seed data is maintained in the `packages/cypress/src/data/seed` directory.

### How Tests Run

- Before All: Set up the DB_PREFIX and DB seed.
- Before Each (Global): Set the DB_PREFIX variable on the platform session storage.
- Before Each (Local): Perform pre-set actions for the scenario.
- Main Section of Test: Steps according to the scenario.
- Assert Section of Test: Validation to the scenario.

### Writing tests

Our specs are documentation. Someone who has never seen a feature should be able to read its spec and understand what people can do and what happens when they do it.

```ts
it('[Admin can manage questions]', () => {
  cy.signIn(admin.email, admin.password);
  cy.visit('/admin/questions');
  cy.contains('h1', 'Questions');

  cy.step('Delete asks for confirmation and can be cancelled');
  cy.adminAction('Delete', question.title);
  cy.contains('[data-slot=dialog-footer] button', 'Cancel').click();
  cy.get('[data-slot=dialog-content]').should('not.exist');

  cy.step('Admin can delete a question');
  cy.adminAction('Delete', question.title);
  cy.confirmDialog();
  cy.expectToast('Question deleted');
});
```

#### Tests

- **Each test is a user journey.** Steps that naturally follow on from each other belong in one test, split up with `cy.step`. A test should never be a single set of expectations.
- **Admin specs follow the admin menu.** Each section has a folder in `src/integration/admin`, with one spec for each page. Specs about the whole admin area, such as `access` and `home`, sit next to the folders.
- **End-to-end only.** Test what a person does in the browser. Don't call the API directly from a test.
- **Each page's spec tests that page.** Reach and check the page inside the spec that tests it, rather than in a separate navigation spec.
- **Keep the specifics in the spec.** Paths, headings and names a reader needs to follow the journey stay in the test. A helper that hides what page you're on or what you're checking is too DRY.
- **No loops.** Instead of `forEach` over cases, write a small named function and call it once per case.
- **Take seeded values from `MOCK_DATA`** rather than typing them into the spec.
- **A member who posts or comments needs a complete profile** (about text and a photo), or the page asks them to complete it instead. `howto_creator` is complete; `subscriber` (`demo_user`) is not.
- **Log in as a seeded account rather than signing up.** `new_member` is a fresh sign-up with no profile yet. `member_one` and `member_two` have complete profiles and no badges. Only specs about signing up use the form.
- **Check emails with `cy.expectEmail`.** A small server stands in for Resend and keeps what the app sends. Notification and news emails skip `@example.com`, `@test.com` and `@resend.dev`, so pick a seeded account with a `@community.test` address, such as `howto_creator` or `research_creator`.
- **Put a random ID in the text you look for in an email.** The fake server keeps every email, so a retry could find one from the last try.
- **To check that no email was sent,** first wait for another email from the same event, then use `cy.expectNoEmail`.
- **Stripe events come from `cy.startMembershipInStripe` and `cy.endMembershipInStripe`.** The Stripe stub reads the email from the test customer ID: `cus_test_<email>` has an active membership, `cus_test_canceled_<email>` has one that ended. `cy.endMembershipInStripe` moves a linked member from the first to the second.

#### Commands

- **Selectors and DOM details belong in commands**, so the test body reads as steps.
- **One job per command.** Name it after what a person does or sees, for example `confirmDialog` or `expectToast`.
- **No `if` statements.** If a command needs to branch, split it into two commands, like `expectFormError` and `expectFieldError`.
- **Log one plain-English line** with `Cypress.log`, and pass `{ log: false }` to the commands inside, so the command log reads like the test.
- **Reuse before adding.** Check `commands.ts`, `commandsUi.ts` and `commandsAdmin.ts` first. For example, use `cy.expectToast` rather than a hand-written toast selector.
- **Choosing from a select:** use `cy.selectOption` for a select on the page and `cy.selectDialogOption` for one inside an open dialog. Both live in `commandsAdmin.ts` but work on any page.

### Execution Steps

Running Cypress E2E Tests

`bun test` to start local environment and open the cypress UI

### Running specs headless locally

`bun test` opens the interactive UI. To run specs from a terminal (for example as an agent), start the app and run Cypress yourself. All commands run from the repo root unless stated.

1. **Local Supabase is running and up to date.** `supabase status` should say it's running. `supabase migration list --local` shows any migration with an empty Local column; apply them with `supabase migration up --local`. A missing migration shows up as a blank page or a `PGRST202` error in the server log.

2. **Build the app like CI does.** Don't test against the dev server (`bun start`): Vite reloads the page when it optimises dependencies and whenever Cypress writes to `src/downloads`, so specs fail at random points.

   ```
   VITE_SITE_VARIANT=test-ci bun run build
   ```

   Rebuild after changing app code. Changes to specs and commands don't need a rebuild.

3. **Write `packages/cypress/cypress.env.json`** (gitignored). `TENANT_ID` is any 8 lowercase letters or digits. `TOKEN_SECRET` is any string; specs use it to sign the links in notification emails. `STRIPE_WEBHOOK_SECRET` is any string; specs use it to sign Stripe events. The other values come from `packages/cypress/.env.local`.

   ```json
   {
     "TENANT_ID": "abcd1234",
     "RESEND_BASE_URL": "http://localhost:3459",
     "STRIPE_WEBHOOK_SECRET": "whsec_abcd1234",
     "SUPABASE_API_URL": "…",
     "SUPABASE_KEY": "…",
     "SUPABASE_SERVICE_ROLE_KEY": "…",
     "TOKEN_SECRET": "abcd1234"
   }
   ```

4. **Start the fake Resend server** from `packages/cypress`, and leave it running. It keeps the emails the app sends, so nothing reaches a real inbox:

   ```
   bun run fake-resend
   ```

5. **Start the app on port 3456** with the same `TENANT_ID`, `TOKEN_SECRET`, `RESEND_BASE_URL` and `STRIPE_WEBHOOK_SECRET`, and leave it running:

   ```
   VITE_SITE_VARIANT=test-ci PORT=3456 TENANT_ID=abcd1234 TOKEN_SECRET=abcd1234 RESEND_API_KEY=re_test RESEND_BASE_URL=http://localhost:3459 STRIPE_WEBHOOK_SECRET=whsec_abcd1234 NODE_ENV=production bun ./server.js
   ```

6. **Run the spec** from `packages/cypress`:

   ```
   VITE_SITE_VARIANT=test-ci node_modules/.bin/cypress run --headless --browser chrome --reporter spec --config retries=0 --spec src/integration/admin/activity/comments.spec.ts
   ```

   - `--reporter spec` prints the failure message. The default reporter writes JUnit XML and the terminal shows only pass/fail counts.
   - `retries=0` stops a flaky spec passing on its second try. To check a new spec is stable, run it twice in a row.
   - A failing test leaves a screenshot in `src/screenshots/`.
   - To run several specs in one go, pass `--browser electron` and a comma-separated or brace list, for example `--spec "src/integration/admin/content/{news,research}.spec.ts"`. Chrome crashes with `* is not a valid URL` when it moves to the second spec.

If a spec fails in a way that doesn't make sense, run a spec you didn't touch (for example `src/integration/admin/content/questions.spec.ts`). If that fails too, the problem is the environment, not your spec.

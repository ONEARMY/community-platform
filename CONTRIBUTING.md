# Contribution Guidelines

Thanks for being here already! You'll find all the information you need to start contributing to the project. Make sure to read them before submitting your contribution.

If you think something is missing, consider sending us a PR.

> **Using an AI coding agent?** Point it at [AGENTS.md](./AGENTS.md) before it writes any code, and read [AI-assisted contributions](#-ai-assisted-contributions) below. We review agent-written PRs by the same standard as any other — you are responsible for what you submit.

## 🍽 Summary

- [Code of conduct](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-code-of-conduct)
- [Getting started](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-getting-started)
- [Project structure](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-project-structure)
- [Branching](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-branching)
- [Style guide](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-style-guide)
- [Testing](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-testing)
- [Submitting a pull request](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-submitting-a-pull-request)
- [AI-assisted contributions](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-ai-assisted-contributions)
- [Joining the team](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-joining-the-team)
- [Contributing with UX/UI Design](https://github.com/ONEARMY/community-platform/blob/main/CONTRIBUTING.md#-contributing-with-uxui-design)

## 👐 Code of Conduct

This project and everyone participating in it is governed by the [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behaviour to [platform@onearmy.earth](mailto:platform@onearmy.earth).

Also check our [Team Principles](./docs/team-principles.md), which guide our work.

## 📟 Getting started

### Prerequisites

- [Bun 1.4.4](https://bun.sh/docs/installation)

### One time setup

1. Fork the repository.

2. Clone the project from the fork you have created previously at first step:

   ```
   git clone https://github.com/<your-github-username>/community-platform.git
   ```

3. Install dependencies
   ```
   bun install
   ```
4. [Create a local supabase instance](./docs/supabase.md)

5. Run the app
   ```
   bun start
   ```

## ⚙️ Technology

Our main technologies are [React Router 7](./docs/react-router-7.md) and [Supabase](./docs/supabase.md)
We try to document some important [Technical Decisions](./docs/technical-decisions.md).

UI components are being gradually migrated from `packages/components` (theme-ui) to a new [shadcn/Base UI + Tailwind CSS v4 library](./src/components/ui/README.md) — see that README for which library to use for new work.

## 🏠 Project Structure

- **`src`**
  - **`routes`** : app routes, including api routes.
  - **`pages`** : Main components for each page are located here. Each folder should correspond to a **feature** of the platform.
  - **`services`** : client-side services to interact with our api and server-side services to interact with supabase or other external service.
  - **`assets`** : contains assets such as icons/images.
  - **`utils`** : contains utility functions.
  - **`components/ui`** : new component library (shadcn / Base UI, Tailwind CSS v4), gradually replacing `packages/components` — see [its README](./src/components/ui/README.md) before adding or migrating components.
- **`packages/components/`**: - general stateless components that compose the app. Legacy theme-ui based library, being migrated to `src/components/ui` opportunistically.
- **`packages/themes/`**: - theme definitions for presentation inherited by components
- **`packages/cypress/`** : contains the test automation of End-to-end tests.
- **`shared`** : contains mainly type definitions

## 🌳 Branching

We have a single `main` branch which is linked to production.

QA sites will be created from Pull Request branches upon adding the `Review allow-preview ✅` label (Mainteiners only).

To contribute, you should fork our `main` branch and create a branch from your own fork. When your changes are ready, submit a PR from your fork branch, into our `main` branch.

It is recommended to update your `main` fork regularly to avoid conflicts.

## 🤓 Style guide

We use `Biome` please install the extension on your IDE https://biomejs.dev/guides/editors/first-party-extensions/.

Add to your `.vscode/settings.json`:

```
   "editor.codeActionsOnSave": {
      "source.organizeImports.biome": "explicit",
      "source.fixAll.biome": "explicit"
   }
```

Also make sure you set your vscode default formatter to Biome (CTRL + SHIFT + P > Format Document With... -> Configure Default Formatter -> Biome).

Running `bun run format` from the project root prior to committing will ensure the code you're adding is formatted to align with the standards of this project.

We expect code to follow standard practices:

- Simple, clear and self-documenting code, with meaningful names.
- avoid deep nesting and prop-drilling and avoid unnecessary abstractions.
- Create additional functions if it would aid code readability.
- Extend existing functions over creating new ones.
- Don't add code comments.

### Interface text

All text people see follows our [Tone of voice guide](./docs/tone-of-voice.md). Text used in more than one file goes in a `labels.ts`. Text used once stays inline where it's used, and text used more than once in a file goes in a constant at the top of it. See [Where text lives](./docs/tone-of-voice.md#where-text-lives).

## ✅ Testing

Writing tests is crucial for maintaining a robust and reliable codebase. Tests provide a safety net that helps catch errors and unintended behaviour changes before they reach production. Keep them simple and as easy to read as the other code.

Test Writing Guidelines:

- Unit Tests are useful for code that has logic, it could be a frontend component or a server-side function.
- E2E tests are useful for full feature tests, which require database interaction.
- Focus on testing significant aspects and edge cases, not for the sake of coverage.
- Adhere to the testing conventions and styles established in the project.
- If your changes affect existing functionality, update the corresponding tests to reflect the new behaviour.
- To check interface text, unit tests import the label when the text is in a `labels.ts`, and use the literal text otherwise. E2E tests look for the exact text people see.

## Security

We have evolved our security practices with the introduction of React-Router 7, Fly.io and Supabase in 2024/2025.
A few practices we ensure:

- Database connection is done server-side only
- Secrets are managed server-side on fly.io
- We use `helmet` for CSP and other security checks
- Reduce and keep packages up-to-date to reduce potential vulnerabilities

## 🚀 Submitting a pull request

### Start from an issue

Find an open issue and **ask to be assigned** before you start. We close unsolicited PRs that don't correspond to an assigned issue.

Work on **one** issue at a time, especially for your first contributions. There are usually lots of small changes we'll ask for while you get up to speed with how we work.

### Keep the PR small and focused

One issue per PR. Don't mix in refactors, reformatting, renames or dependency bumps that the issue didn't call for.

### Screenshots are required for UI changes

If your PR touches anything under `src/pages`, `src/components`, `packages/components`, `packages/themes`, or any `.css` file, run the app and look at your change before you submit it. Then attach to the PR description:

- a **before** and **after** screenshot
- the same view at **mobile width** (375px)

A UI change with no screenshot gets closed.

### Write a short description

Use the PR template and keep it **under 400 words**. Say what changed. Don't restate the diff, don't narrate how you arrived at the solution, and don't replace the template with your own format. Link the issue with `Closes #123`.

### What we close without review

- No assigned issue (for first-time contributors)
- UI change with no screenshot
- PR template deleted or ignored
- A description that is mostly generated filler
- Unrelated refactors, reformatting or dependency bumps bundled in
- Code the author clearly hasn't run

## 🤖 AI-assisted contributions

Using an AI agent is fine. Submitting its output unread is not.

If you used one, you're expected to have:

1. **Run the app** and tested the change yourself.
2. **Read the whole diff** and be able to explain any line of it in review.
3. **Checked it against this guide** — especially [style](#-style-guide), [testing](#-testing), and the screenshot requirement above.
4. **Said so in the PR.** We don't mind; it helps us review.

Agents should read [AGENTS.md](./AGENTS.md), which carries the same rules in a form they follow well.

The most common failures we see in agent-written PRs, in order: no screenshot on a UI change, a description many times longer than the diff deserves, the PR template discarded, code comments added (we almost never need them).

## 🤝 Joining the team

We are always open to have more people involved. If you would like to contribute more often and become a maintainer, we would love to welcome you to the team. [Join us on Discord](https://discord.gg/gJ7Yyk4) and checkout the [development](https://discord.com/channels/586676777334865928/938781727017558018) channel. Feel free to introduce yourself and outline:

1. How much time you feel you can dedicate to the project
2. Any relevant experience working with web technologies

We ask this so that we can better understand how you might fit in with the rest of the team, and maximise your contributions.

Here are more details about what to expect from becoming a [Maintainer](./docs/maintainers.md)

## 🎨 Contributing with UX/UI Design

We always welcome UX/UI design contributions in various shapes and forms. Whether it's designing new features, giving design feedback or optimising the existing flows.

The best way to start would be to look at [open design issues](https://github.com/ONEARMY/community-platform/issues?q=is%3Aissue%20state%3Aopen%20label%3A%22Task%3A%20Design%22) here in our GitHub Repository to see if anything sparks your interest. Another way is to get in touch with us [through Discord](https://discord.gg/p4hWHYeG), the introduce-yourself channel is a good place for that. :) Then we can chat about what would be interesting for you to help out with, as well as what we are currently working on.

In the meantime you can check out our UI component libraries in Storybook. There are currently two, side by side during the migration described in [src/components/ui/README.md](./src/components/ui/README.md):

- New shadcn/Base UI library: [storybook.onearmy.earth](https://storybook.onearmy.earth), or run `bun run storybook:ui` locally (port 6008).
- Legacy `oa-components` (theme-ui): run `bun run storybook` locally (port 6006).

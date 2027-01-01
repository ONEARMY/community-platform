# Tone of voice guide

All text people read in the platform follows this guide: buttons, headings, form fields, toasts, errors, emails and empty pages. Interface text lives in `labels.ts` files, not inline in components. See [Where text lives](#where-text-lives).

## Why we sound like this

We write so people can share what they make and learn from each other. Three reasons shape every word.

| We are      | Because                                                  | So our words                                   |
| ----------- | -------------------------------------------------------- | ---------------------------------------------- |
| Helpful     | We're a friendly bunch who want to support everyone      | Show people what to do next, and never blame them |
| Simple      | We're global, and English isn't everyone's first language | Use short sentences and everyday words         |
| Encouraging | We're changing the world together                        | Celebrate people and what they make            |

When the three conflict, simple wins. If people can't understand a sentence, it can't help or encourage them.

## Our three principles

### Helpful

Every message should leave people knowing what to do next. Answer the question they'll have next, like how long a review takes. Say "you" and "we", and never blame: "If that seems wrong, let us know" beats "Restricted area".

### Simple

Many readers use English as a second language, or read us through a translation tool.

- Keep sentences under 15 words.
- Avoid idioms, slang and wordplay. "Gotta" and "oh nos" don't translate.
- Be literal about time: "up to 3 days", not "a few days".
- Shorten big numbers: "37.8K views", not "37,843 views". Being easy to read matters more than being exact. Only prices, payments and numbers people type stay exact.

### Encouraging

We're excited about people and what they make, not about our features. Be most encouraging when someone joins, publishes or gets a first comment, and stay encouraging when something goes wrong. Don't use slang or hype to sound fun, like "sweet sweet", "awesome power" or "whoop".

## Tone by situation

Our voice stays the same. Our energy changes with how the person feels.

| Moment                       | Pattern                             | Example                                                                        |
| ---------------------------- | ----------------------------------- | ------------------------------------------------------------------------------ |
| Joining, publishing, approval | Celebrate + what happens next       | Yay! Welcome to One Army!                                                      |
| Saves                        | Done + what it means for them       | Map pin saved! People nearby can now find you.                                 |
| Empty pages                  | What's missing + an invitation      | No questions yet. Ask the first one!                                           |
| Logged-out prompts           | Their thing + log in                | We'd love to see your project! Log in to share it.                             |
| Errors                       | What happened + how to fix it       | That doesn't look like a YouTube link. Try one like youtube.com/watch?v=…      |
| Waiting and moderation       | How long + thanks                   | Reviews are done by humans, so this can take up to 3 days. Thanks for your patience. |
| Deleting                     | The action as a question + what it means | Delete this step? This can't be undone.                                   |

## Style basics

- Sentence case everywhere: "Load more", "Display name".
- UK spelling: organisation, mould, colour.
- One exclamation mark at most, and only for joining, publishing and approvals.
- No emoji in interface text. Screen readers read them out.
- Ellipses only for things in progress, like "Saving…".

## Words we use

Use one word for one thing, everywhere.

| Use                | Don't use                      | Notes                                       |
| ------------------ | ------------------------------ | ------------------------------------------- |
| Log in, log out    | Login, sign in, sign-in        | "Log in" is the action.                     |
| Sign up            | Register                       | For creating a new account.                 |
| Profile            | Account (for public info)      | Your profile is what others see.            |
| Account            | Profile (for settings)         | Your account is your email, password and settings. |
| Project            | Guide, how-to                  | Anything shared in the Library.             |
| Guide              | Doc, help page                 | Only for the pages in Guides for Admins.    |
| Map pin            | Location, workspace pin, pin   |                                             |
| Organisation       | Organization, org              |                                             |
| Useful             | Like, upvote                   | The vote people give to good content.       |
| Email              | E-mail                         | Noun and verb.                              |

## Before you ship

- [ ] Would someone learning English understand it the first time?
- [ ] Does the energy fit the situation?
- [ ] Does it tell people what to do next?

## Where text lives

Put text where it is easiest to read and change. That depends on how it is used.

- **Used in more than one file, with the same meaning:** put it in a `labels.ts` and import it. Use the feature's own file, like `src/pages/Question/labels.ts`, or `src/pages/common/labels.ts` when features share it. Toasts, common buttons and delete messages usually belong here, so they stay the same everywhere.
- **Used once:** write it inline, where it's used.
- **Used more than once in one file:** put it in a constant at the top of that file.
- **Longer than a sentence:** keep it inline where it's used, so it reads as prose. This covers emails, guidance and the legal pages.

Share text by meaning, not by matching words. Two "Save" buttons that do different things can each keep their own text.

In a `labels.ts`, export plain objects grouped by purpose (`headings`, `buttons`, `toasts`). Use a function when the text needs a value, like `` (name: string) => `Send a message to ${name}` ``.

Not interface text, and fine to leave inline: CSS classes, URLs, `data-cy` and `data-testid` values, enum and API values, and log messages only developers see.

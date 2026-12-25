# Platform UI (shadcn / Base UI)

A new component library built with [shadcn](https://ui.shadcn.com/) and [Base UI](https://base-ui.com/) primitives, styled with Tailwind CSS v4. It lives alongside the existing [`oa-components`](../../../packages/components) (theme-ui) library rather than replacing it outright.

## Why a second library

`oa-components`'s `Icon` system and general styling setup predate current tooling (theme-ui, Emotion runtime CSS-in-JS, a hand-maintained icon glyph map). Rather than a big-bang rewrite of 100+ components and their 140+ call sites across the app, this library is adopted via a **strangler-fig migration**: new components and pages use this library going forward, existing `oa-components` usage is left as-is and migrated opportunistically over time. There is no fixed deadline to finish migrating or to delete `oa-components`.

## Location

Components live in `src/components/ui/` — app-local, not a separate Bun workspace package. `oa-components` is only really consumed by this one app (its own Storybook is just a dev harness), so a new workspace package would only add build/export-condition overhead (`tsc --build`, dual `bun`/`import` package.json exports) that this app's Vite setup doesn't actually need — Vite already consumes `.tsx` source directly.

## Base UI, not Radix

This project uses shadcn's `--base base` option, which generates components on top of [Base UI](https://base-ui.com/) instead of Radix. Set up via:

```
bunx shadcn@latest init -y -d -b base -t vite
```

Add new components the normal way:

```
bunx shadcn@latest add <component>
```

## Design-system lint

`bun run lint:design` runs [@shadcn/lint](https://github.com/shadcn-ui/lint) via oxlint (config: `.oxlintrc.json`), enforcing Tailwind rules — no raw palette colors, no arbitrary values, no restyling a component from its call site. Biome still handles everything else.

Follow the rules. Prefer a theme token, a component variant, or an `@utility` in `src/styles/ui-globals.css` over an arbitrary value.

The one exception is code vendored from shadcn: where a violation can't be fixed trivially (e.g. `transition-[width]`, which has no token form), disable the rule for that file rather than rewriting upstream code:

```js
// oxlint-disable shadcn/no-restyle shadcn/no-arbitrary-values
```

Code we write gets no exception.

## Theming: tenant colors via CSS variables

Tenant brand colors (`primary`, `accent`, each with a `-hover` variant) come from the `tenant_settings` table in Supabase, and are already wired up independently of this library:

`tenant_settings` (DB) → `TenantSettingsService.get()` → `root.tsx` `loader()` → an SSR-rendered `<style>:root { --color-primary: ...; --color-accent: ...; }</style>` tag in `<head>`.

This library's theme (`src/styles/ui-globals.css`) maps shadcn's expected tokens onto those same variables:

```css
--primary: var(--color-primary);
--accent: var(--color-accent);
```

So this library and the legacy `oa-themes`/theme-ui setup both read from the exact same DB-driven CSS variables — no duplicate theming logic, no backend changes needed. `primary`, `accent` and `secondary` are DB-driven, editable at `/admin/settings/theme`. `secondary` falls back to shadcn's static grey when unset. shadcn's `muted`/`destructive` keep their static defaults.

For exact hover-color parity with the legacy `Button` (which swaps to `--color-primary-hover` outright rather than an opacity-based hover), the default button variant uses an arbitrary Tailwind value: `hover:bg-[var(--color-primary-hover)]`.

In Storybook, `.storybook/tenants.ts` mirrors each tenant's `tenant_settings` colours (primary, accent and secondary) and is shared by both Storybooks. Pick a tenant from the paintbrush toolbar menu, or pick **All tenants** to see a story in every tenant's colours side by side. Overlays that render into a portal, such as Dialog, use Precious Plastic's colours in that view.

## Icons: custom SVGs, not an icon library

Of the ~110 icons in the legacy `oa-components` `Icon` system, ~90 are already custom brand art (not generic icons) — the platform's icons are a deliberate part of its visual identity, not a place to introduce a generic icon library like lucide-react.

Convention for this library:

- Custom icons live as raw `.svg` files under `src/components/ui/icons/`, imported directly as components via `vite-plugin-svgr`'s `?react` suffix:

  ```tsx
  import Close from './icons/close.svg?react';

  <Close className="size-4 text-muted-foreground" />;
  ```

  No central glyph-map/switch component — each icon is its own tree-shakeable import, which is what makes this approach tree-shakeable (the legacy `Icon` component's shared glyph object meant every consumer bundled references to essentially all ~90 icons regardless of which one they used).

- Source SVGs should use `fill="currentColor"` (or `stroke="currentColor"`) and no inline `width`/`height`/pixel `style` — size and color are controlled by the consumer via `className`, exactly like Base UI/shadcn's own icon usage. Multicolor brand art is the exception: it keeps its literal fills.
- Icons are ported opportunistically, as the components that need them get migrated. Most of the legacy custom icons still live only in `oa-components`.
- 19 of the legacy glyphs are generic (`react-icons`, e.g. `menu`, `lock`, `check`, `filter`) rather than custom brand art. These are a small, drawable set — the plan is to eventually commission custom versions of these too and drop the `react-icons` dependency entirely, rather than pull in a generic icon library (e.g. lucide-react) for them. Not a blocker for anything else in this library.
- Separately, 23 confirmed-unused legacy icon assets (~281KB, mostly old map-pin iconography) were deleted from `packages/components/assets/icons/` as basic repo hygiene. A further pass to optimize the oversized remaining assets (several are 10-30KB Figma exports that should be sub-2KB) was considered and intentionally deferred — out of scope for this change.

## Rendering raw/CMS HTML

For content that comes pre-rendered as HTML (e.g. `dangerouslySetInnerHTML`) rather than authored as JSX, wrap it in `prose max-w-none dark:prose-invert` (via [`@tailwindcss/typography`](https://github.com/tailwindlabs/tailwindcss-typography)) instead of hand-styling each tag. Tailwind's Preflight strips default browser spacing/font-sizing from `h1`–`h6`, `p`, `ul`, etc., so unstyled HTML needs this to look reasonable. `max-w-none` drops the plugin's default `65ch` cap. See `src/routes/_.membership-terms.tsx` for an example.

## Storybook

This library has its **own** Storybook instance, independent of `oa-components`'s (`packages/components/.storybook`, port 6006):

```
bun run storybook:ui
```

It's deployed at [storybook.onearmy.earth](https://storybook.onearmy.earth). CI builds it on every PR (`bun run storybook:ui:build`) and deploys it on every merge to `main`. The legacy `oa-components` Storybook isn't deployed. Run it locally with `bun run storybook`.

Runs on port 6008, config at `.storybook` (repo root). It intentionally does not reuse the app's root `vite.config.ts` (React Router's SSR plugin, VitePWA, and Leaflet chunking are irrelevant to isolated component rendering, and the React Router plugin actually can't run outside the real app — see `.storybook/main.ts`'s `viteConfigPath` for why an explicit empty `vite.config.ts` is pointed to instead of letting `@storybook/builder-vite` auto-discover the nearest one). It has its own lean plugin set (Tailwind, SVGR, tsconfig-paths) via `viteFinal`, and shares its tenant switcher and colours (`.storybook/tenants.ts`) with the legacy Storybook, so both libraries can be checked under the same tenant brand colors.

### Story checklist

Every component in this folder has a `*.stories.tsx` next to it. A story file should:

- **Sit in the right sidebar group.** Set `title` to one of `Foundations/`, `Primitives/`, `Forms/`, `Feedback/`, `Overlays/`, `Navigation/`, `Platform/` (components specific to this platform, such as `Username`) `Patterns/` (several components composed together) or `Layouts/` (a whole page).
- **Say when to use it.** Put this in `parameters.docs.description.component`. The codebase has no code comments, so don't use JSDoc for it. Where the component overlaps with another, say which to pick.
- **Show every variant and size** the component exposes through `cva`, plus an `AllVariants` grid.
- **Show every state it can be in:** disabled, invalid, loading, empty and long content. Form controls show a label, help text and an error message together.
- **Render the same every time.** Use fixtures or the seeded faker from `preview.tsx`, and no remote images.
- **Cover mobile** if the layout changes below the `desktop-nav` breakpoint: add a story at the `mobile` viewport.
- **Pass the Accessibility panel** in every tenant theme.

`patterns/` holds stories that compose several components the way the platform repeats them on more than one page, such as a comment or a form field. Patterns use only components from this folder. Each pattern's description names the page it mirrors and any piece left out because it still comes from `oa-components`. Add new patterns to the list on `patterns/introduction.mdx`. When you change the code a pattern or layout mirrors, even outside this folder, update its story in the same PR.

`layouts/` holds stories for whole pages, such as the settings page or an admin list page. Layouts reuse patterns and components from this folder, and show how the page changes on small screens. Every new page built from this library gets a layout, even one used in only one place. Add new layouts to the list on `layouts/introduction.mdx`.

### Docs pages

`docs/foundations/` holds the Foundations pages: Introduction (the Storybook's landing page), Colour, Typography, Spacing and Radii. They show each token in `src/styles/ui-globals.css` with the value the browser computes, using the helpers in `.storybook/foundations.tsx`.

If you add, remove or rename a token in `ui-globals.css`, update the matching page in the same PR. `bun run test:unit` fails if a `--color-*` token in the `@theme inline` block isn't on the Colour page.

## What's intentionally out of scope here

- Migrating the rest of the 100+ existing `oa-components` components or their call sites (the notification panel under `src/pages/common/Header/Menu/Notifications/` is the first one migrated).
- Porting the remaining custom icons.
- Dropping `react-icons` (blocked on custom art for the 19 generic glyphs).
- Deleting `oa-components`/`oa-themes` — only after the migration is complete.

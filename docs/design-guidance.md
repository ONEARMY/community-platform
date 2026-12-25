# Design guidance

How to design for the community platform. It's for anyone designing here, people and AI agents alike.

## Who it's for

The platform is for people who make things, all over the world. Many read in a second language, and they have different levels of confidence with technology. Design for them, not for other designers. Every rule below follows from this.

## Start from what exists

- Look at layouts first, then patterns, then components. Use the nearest match before designing anything new.
- Check the code as well as open issues, because something marked "to do" may already be built.
- A new component is the last resort. If you propose one, say why nothing existing fits.

## Read the real values

Get tokens from the Storybook at [storybook.onearmy.earth](https://storybook.onearmy.earth) and from `src/styles/ui-globals.css`. Don't guess them from screenshots.

## Design from the real platform

Base designs on real pages and real content: projects, research, questions, map pins and comments. Don't fall back on generic app layouts. When a design copies a page, name the page.

## One system, three brands

- The brands are Precious Plastic (yellow), Project Kamp (green) and Fixing Fashion (red).
- Use the brand colour for the main action and accents only. Everything else stays neutral.
- A design has to work in all three brands. Check it with the theme switcher.

## Colour carries meaning

- Success, warning and destructive each mean one thing.
- Meaning never comes from colour alone. Add an icon, a label or text.
- Text meets WCAG AA in every brand.
- Shared colours are the maintainers' decision, so propose a change rather than make it.

## Hierarchy and type

- Headings use Varela Round, body text uses Inter and navigation uses Klima.
- Use sentence case.
- Give each view one clear main action.

## Shape and space

- Use the spacing and radius scales. The spacing unit is 5px, so `p-4` is 20px, not Tailwind's usual 16px.
- Keep the platform's look: rounded cards with a strong outline.
- Leave space between elements rather than adding more dividers or boxes.

## Icons

- Our icons are hand-drawn and part of the platform's look. Use them, not a generic icon library.
- Use an icon to help people scan or to show a status, never as decoration.
- Put a text label next to an icon. Use an icon on its own only for actions everyone knows, such as close or search.
- One icon means one thing, everywhere.
- Single-colour icons take the colour of the text around them. Icons drawn in colour keep their colours.
- If no icon fits, say so. Don't fill the gap with a generic one.

See the Icons page in the Storybook for examples.

## Brand art

- Logos, profile badges, map pins and illustrations share one hand-drawn style: a thick black line and flat pastel fills.
- New art follows that style. Don't use stock illustrations or generic icon sets.
- AI can help draw icons and simple SVGs, in the same style. Don't use AI-generated art for anything more, such as illustrations, logos, badges or photos.
- Logos, badges and map pins are uploaded for each platform. Design for the art each platform has, and leave room for art you haven't seen.
- Never redraw, recolour or crop a logo or badge.
- Use an illustration only to mark a moment: an empty page, a success or an error.

See the Brand art page in the Storybook for examples.

## Mobile is a full design

Design the 375px view, not just the desktop one. Decide what changes on small screens, such as tabs scrolling sideways and cards running edge to edge.

## Design every state and every role

- States: empty, loading, error, success, long content and a first-time user.
- Long content includes translated text. Check labels in a longer language such as German.
- Roles: logged out, member, beta tester and admin. Admins don't see beta features unless they also have the beta tester role.

## Accessibility is part of the design

- Every field has a visible label.
- Focus states are clear.
- Icon-only buttons have a name.
- Tap targets are at least 44px on mobile. Use the `lg` and `icon-lg` button sizes there.
- Links that open a new tab say so, including to screen readers.

## Words are part of the design

- Follow the tone of voice principles in `docs/tone-of-voice.md`: helpful, simple and encouraging.
- Many readers use a translation tool, so keep words plain and literal.
- Errors say how to fix the problem, and delete prompts ask a question.

## Hand-off

- Name the components and variants the design uses, as they appear in the Storybook.
- A new look needs a new variant. The design lint blocks one-off restyling.
- New icons go in `src/components/ui/icons`, drawn in the style of the existing `nav-*` icons.

## Out of scope unless asked

Dark mode (parked), map files, and moving legacy screens to the new library.

## Writing the ticket

- Keep the ticket short and put the detail on a design canvas.
- Use these sections: what we'd like, "Decide before starting", "Done when" and "Out of scope".
- Recommend an option for every open decision.

## Working with the maintainers

- Offer two or three options, with one recommended.
- Show before and after, at desktop and mobile width.
- If something isn't known, leave it out rather than invent it, and say what you left out.

## What good looks like

- Plain and specific beats clever.
- Real content over placeholders.
- Fewer boxes and more space.
- One obvious next step on every page.
- Always give a bold option alongside the safe ones.
- The design works for someone reading in their second language, on a small phone, in any of the three brands.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const uiDir = __dirname;

const storyGroups = [
  'Foundations',
  'Primitives',
  'Forms',
  'Feedback',
  'Overlays',
  'Navigation',
  'Platform',
  'Patterns',
  'Layouts',
  'Emails',
];

const notComponents: string[] = [
  '../../.server/templates/renderTiptapEmail.tsx',
  '../../../supabase/functions/send-email/_templates/moderation-email.tsx',
  '../../../supabase/functions/send-email/_templates/components/parent-box.tsx',
];

const withoutDotSlash = (path: string) => path.replace(/^\.\//, '');

const storySources = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>(
      [
        './**/*.stories.tsx',
        '../../.server/templates/**/*.stories.tsx',
        '../../../supabase/functions/send-email/_templates/**/*.stories.tsx',
      ],
      {
        query: '?raw',
        import: 'default',
        eager: true,
      },
    ),
  ).map(([path, source]) => [withoutDotSlash(path), source]),
);

const files = Object.keys(
  import.meta.glob([
    './**/*.tsx',
    '../../.server/templates/**/*.tsx',
    '../../../supabase/functions/send-email/_templates/**/*.tsx',
  ]),
).map(withoutDotSlash);

const emailStoryFiles = (folder: string) =>
  Object.keys(storySources).filter((file) => file.startsWith(folder));

const storyFiles = Object.keys(storySources);

const patternStoryFiles = storyFiles.filter((file) => file.startsWith('patterns/'));

const layoutStoryFiles = storyFiles.filter((file) => file.startsWith('layouts/'));

const storyTitle = (file: string) =>
  storySources[file].match(/title:\s*['"]([^'"]+)['"]/)?.[1];

const componentFiles = files.filter(
  (file) =>
    !file.endsWith('.stories.tsx') &&
    !file.endsWith('.test.tsx') &&
    !notComponents.includes(file),
);

const themeBlock =
  readFileSync(join(uiDir, '../../styles/ui-globals.css'), 'utf8').match(
    /@theme inline \{([\s\S]*?)\n\}/,
  )?.[1] ?? '';

const colourTokens = [...themeBlock.matchAll(/(--color-[\w-]+):/g)].map((match) => match[1]);

const colourPage = readFileSync(join(uiDir, 'docs/foundations/colour.mdx'), 'utf8');

describe('Platform UI Storybook coverage', () => {
  it('finds the colour tokens in ui-globals.css', () => {
    expect(colourTokens.length).toBeGreaterThan(0);
  });

  it.each(componentFiles)('%s has a matching stories file', (file) => {
    expect(storyFiles).toContain(file.replace(/\.tsx$/, '.stories.tsx'));
  });

  it.each(storyFiles)('%s is in a known sidebar group', (file) => {
    const title = storyTitle(file);

    expect(title).toBeDefined();
    expect(storyGroups).toContain(title?.split('/')[0]);
  });

  it('finds the pattern stories', () => {
    expect(patternStoryFiles.length).toBeGreaterThan(0);
  });

  it.each(patternStoryFiles)('%s is in the Patterns group', (file) => {
    expect(storyTitle(file)).toMatch(/^Patterns\//);
  });

  it('finds the layout stories', () => {
    expect(layoutStoryFiles.length).toBeGreaterThan(0);
  });

  it.each(layoutStoryFiles)('%s is in the Layouts group', (file) => {
    expect(storyTitle(file)).toMatch(/^Layouts\//);
  });

  it.each([
    '../../.server/templates/',
    '../../../supabase/functions/send-email/_templates/',
  ])('finds the email stories in %s', (folder) => {
    expect(emailStoryFiles(folder).length).toBeGreaterThan(0);
  });

  it.each(
    storyFiles.filter((file) => file.startsWith('../')),
  )('%s is in the Emails group', (file) => {
    expect(storyTitle(file)).toMatch(/^Emails\//);
  });

  it.each(colourTokens)('%s is documented on the Colour page', (token) => {
    expect(colourPage).toContain(`token="${token}"`);
  });

  it('only allowlists files that exist', () => {
    for (const file of notComponents) {
      expect(files).toContain(file);
    }
  });
});

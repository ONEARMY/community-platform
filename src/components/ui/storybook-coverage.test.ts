import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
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
];

const notComponents: string[] = [];

const files = readdirSync(uiDir, { recursive: true, encoding: 'utf8' }).map((file) =>
  relative(uiDir, join(uiDir, file)),
);

const storyFiles = files.filter((file) => file.endsWith('.stories.tsx'));

const componentFiles = files.filter(
  (file) =>
    file.endsWith('.tsx') &&
    !file.endsWith('.stories.tsx') &&
    !file.endsWith('.test.tsx') &&
    !notComponents.includes(file),
);

describe('Platform UI Storybook coverage', () => {
  it.each(componentFiles)('%s has a matching stories file', (file) => {
    expect(storyFiles).toContain(file.replace(/\.tsx$/, '.stories.tsx'));
  });

  it.each(storyFiles)('%s is in a known sidebar group', (file) => {
    const source = readFileSync(join(uiDir, file), 'utf8');
    const title = source.match(/title:\s*['"]([^'"]+)['"]/)?.[1];

    expect(title).toBeDefined();
    expect(storyGroups).toContain(title?.split('/')[0]);
  });

  it('only allowlists files that exist', () => {
    for (const file of notComponents) {
      expect(files).toContain(file);
    }
  });
});

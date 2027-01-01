import { describe, expect, it } from 'vitest';

import { sanitizeFileName } from './storage';

describe('sanitizeFileName', () => {
  it.each([
    ['plan v2.pdf', 'plan_v2.pdf'],
    ['../../settings/logo.png', 'logo.png'],
    ['..\\logo.png', 'logo.png'],
    ['..', 'file'],
    ['logo.png?x=1', 'logo.png_x_1'],
  ])('turns %s into %s', (name, expected) => {
    expect(sanitizeFileName(name)).toBe(expected);
  });
});

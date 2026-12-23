import { describe, expect, it } from 'vitest';
import { isAllowedImagePickerPath } from './imagePickerPaths';

describe('isAllowedImagePickerPath', () => {
  it('allows academy image uploads', () => {
    expect(isAllowedImagePickerPath('academy')).toBe(true);
  });

  it('rejects arbitrary or traversal paths', () => {
    expect(isAllowedImagePickerPath('../secrets')).toBe(false);
    expect(isAllowedImagePickerPath('unknown')).toBe(false);
  });
});


import { describe, expect, it } from 'vitest';
import { isShareCode, shareLink } from './shareService.server';

describe('shareLink', () => {
  it('adds the code to the community link', () => {
    expect(shareLink('https://community.example.com', 'abc12345')).toBe(
      'https://community.example.com/?ref=abc12345',
    );
  });

  it('keeps the plain link when there is no code', () => {
    expect(shareLink('https://community.example.com', null)).toBe('https://community.example.com');
  });
});

describe('isShareCode', () => {
  it.each(['abc12345', 'A_b-1234'])('accepts %s', (code) => {
    expect(isShareCode(code)).toBe(true);
  });

  it.each([null, '', 'short', 'much-too-long-code', '<script>'])('rejects %s', (code) => {
    expect(isShareCode(code)).toBe(false);
  });
});

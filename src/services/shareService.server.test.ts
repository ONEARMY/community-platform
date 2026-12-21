import { describe, expect, it } from 'vitest';
import { shareLink } from './shareService.server';

describe('shareLink', () => {
  it('adds the code to the community link', () => {
    expect(shareLink('https://community.example.com', 'DAVE-X4K2')).toBe(
      'https://community.example.com/?ref=DAVE-X4K2',
    );
  });

  it('keeps the plain link when there is no code', () => {
    expect(shareLink('https://community.example.com', null)).toBe('https://community.example.com');
  });
});

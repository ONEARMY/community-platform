import '@testing-library/jest-dom/vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { ProfileType } from 'oa-shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import starActive from './icons/star-active.svg';
import { MemberBadge } from './member-badge';

const BROKEN_URL = 'https://example.com/broken.png';

class FakeImage {
  complete = false;
  naturalWidth = 0;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  set src(value: string) {
    setTimeout(() => (value === BROKEN_URL ? this.onerror?.() : this.onload?.()));
  }
}

const profileType = new ProfileType({
  id: 1,
  name: 'workspace',
  displayName: 'Workspace',
  imageUrl: 'https://example.com/large.png',
  smallImageUrl: 'https://example.com/small.png',
  isSpace: true,
});

const imageIn = (container: HTMLElement) =>
  container.querySelector('[data-slot="avatar-image"]') as HTMLImageElement | null;

const fallbackIn = (container: HTMLElement) =>
  container.querySelector('[data-slot="avatar-fallback"]');

const finishLoading = () => act(() => new Promise((resolve) => setTimeout(resolve)));

describe('MemberBadge', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', FakeImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders nothing without a profile type', () => {
    const { container } = render(<MemberBadge />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['sm', profileType.smallImageUrl],
    ['default', profileType.smallImageUrl],
    ['md', profileType.imageUrl],
    ['lg', profileType.imageUrl],
    ['xl', profileType.imageUrl],
  ] as const)('uses the right image at size %s', async (size, expected) => {
    const { container } = render(<MemberBadge profileType={profileType} size={size} />);

    await waitFor(() => expect(imageIn(container)).toHaveAttribute('src', expected));
  });

  it('uses the small image by default', async () => {
    const { container } = render(<MemberBadge profileType={profileType} />);

    await waitFor(() =>
      expect(imageIn(container)).toHaveAttribute('src', profileType.smallImageUrl),
    );
  });

  it('passes alt and lazy loading to the image', async () => {
    const { container } = render(<MemberBadge profileType={profileType} />);

    await waitFor(() => expect(imageIn(container)).toBeInTheDocument());

    expect(fallbackIn(container)).not.toBeInTheDocument();
    expect(imageIn(container)).toHaveAttribute('alt', 'Workspace');
    expect(imageIn(container)).toHaveAttribute('loading', 'lazy');
  });

  it('shows the star when the image url is empty', () => {
    const { container } = render(
      <MemberBadge profileType={new ProfileType({ ...profileType, smallImageUrl: '' })} />,
    );

    expect(imageIn(container)).not.toBeInTheDocument();
    expect(fallbackIn(container)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Workspace' })).toHaveAttribute('src', starActive);
  });

  it('shows the star when the image fails to load', async () => {
    const { container } = render(
      <MemberBadge profileType={new ProfileType({ ...profileType, smallImageUrl: BROKEN_URL })} />,
    );

    await finishLoading();

    expect(imageIn(container)).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Workspace' })).toHaveAttribute('src', starActive);
  });

  it('keeps data-cy and title on the root before the image loads', () => {
    const { container } = render(<MemberBadge profileType={profileType} />);

    const root = container.querySelector('[data-cy="MemberBadge-workspace"]');
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('title', 'Workspace');
    expect(imageIn(container)).not.toBeInTheDocument();
  });
});

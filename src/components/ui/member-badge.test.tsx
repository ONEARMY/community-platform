import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ProfileType } from 'oa-shared';
import { describe, expect, it } from 'vitest';
import starActive from './icons/star-active.svg';
import { MemberBadge } from './member-badge';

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

describe('MemberBadge', () => {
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
  ] as const)('uses the right image at size %s', (size, expected) => {
    const { container } = render(<MemberBadge profileType={profileType} size={size} />);

    expect(imageIn(container)).toHaveAttribute('src', expected);
  });

  it('uses the small image by default', () => {
    const { container } = render(<MemberBadge profileType={profileType} />);

    expect(imageIn(container)).toHaveAttribute('src', profileType.smallImageUrl);
  });

  it('passes alt and lazy loading to the image', () => {
    const { container } = render(<MemberBadge profileType={profileType} />);

    fireEvent.load(imageIn(container)!);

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

  it('shows the star when the image fails to load', () => {
    const { container } = render(<MemberBadge profileType={profileType} />);

    fireEvent.error(imageIn(container)!);

    expect(imageIn(container)).toHaveClass('invisible');
    expect(fallbackIn(container)?.querySelector('img')).toHaveAttribute('src', starActive);
  });

  it('keeps data-cy and title on the root before the image loads', () => {
    const { container } = render(<MemberBadge profileType={profileType} />);

    const root = container.querySelector('[data-cy="MemberBadge-workspace"]');
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('title', 'Workspace');
    expect(imageIn(container)).toHaveClass('invisible');
  });
});

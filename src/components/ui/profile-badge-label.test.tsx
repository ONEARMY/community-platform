import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProfileBadgeContentLabel } from '@/components/ui/profile-badge-label';

const profileBadge = {
  id: 1,
  name: 'prop',
  displayName: 'PRO',
  imageUrl:
    'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/pro.svg',
};

const longProfileBadge = {
  id: 2,
  name: 'super supporter',
  displayName: 'super supporter league of precious plastic recycling heroes',
  imageUrl:
    'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/pro.svg',
};

describe('ProfileBadgeContentLabel', () => {
  it('renders the badge image and display name', () => {
    const { getByText, getByAltText } = render(
      <ProfileBadgeContentLabel profileBadge={profileBadge} />,
    );

    expect(getByText('PRO')).toBeInTheDocument();
    expect(getByAltText('PRO')).toHaveAttribute('src', profileBadge.imageUrl);
  });

  it('keeps the profileBadge test hook', () => {
    const { container } = render(<ProfileBadgeContentLabel profileBadge={profileBadge} />);

    expect(container.querySelector('[data-cy="profileBadge"]')).toBeInTheDocument();
  });

  it('wraps and does not truncate a long badge name', () => {
    const { container } = render(<ProfileBadgeContentLabel profileBadge={longProfileBadge} />);

    const label = container.querySelector('[data-cy="profileBadge"]');
    expect(label).toBeInTheDocument();
    expect(label).toHaveClass('whitespace-normal');
    expect(label).toHaveClass('shrink');
    expect(label).toHaveClass('font-normal');
    expect(label).toHaveClass('normal-case');
    expect(label).not.toHaveClass('whitespace-nowrap');
    expect(label).not.toHaveClass('shrink-0');
    expect(label).not.toHaveClass('font-medium');
    expect(label).not.toHaveClass('capitalize');
    expect(label).toHaveClass('bg-softblue');
    expect(label).toHaveClass('rounded-unit');
  });

  it('renders a long badge name in full without truncating the span', () => {
    const { container, getByText } = render(
      <ProfileBadgeContentLabel profileBadge={longProfileBadge} />,
    );

    const name = getByText(longProfileBadge.displayName);
    expect(name.tagName).toBe('SPAN');
    expect(name).not.toHaveClass('truncate');
    expect(container.querySelector('.truncate')).not.toBeInTheDocument();
  });
});

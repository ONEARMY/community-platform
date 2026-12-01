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
});

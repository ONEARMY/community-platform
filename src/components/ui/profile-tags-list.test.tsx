import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProfileTagsList } from './profile-tags-list';

describe('ProfileTagsList', () => {
  it('shows the given tags', () => {
    const { getByText } = render(
      <ProfileTagsList
        tags={[
          { id: 1, createdAt: new Date(), name: 'Electronics', profileType: 'space' },
          { id: 2, createdAt: new Date(), name: 'Graphic Design', profileType: 'member' },
        ]}
        isSpace={false}
      />,
    );

    expect(getByText('Electronics')).toBeInTheDocument();
    expect(getByText('Graphic Design')).toBeInTheDocument();
  });

  it('shows nothing when no tags or visitor info present', () => {
    const { getByTestId } = render(<ProfileTagsList tags={[]} isSpace />);

    expect(getByTestId('ProfileTagsList')).toBeEmptyDOMElement();
  });

  it('shows open when open for visitors', () => {
    const { getByText } = render(
      <ProfileTagsList tags={[]} visitorPolicy={{ policy: 'open' }} isSpace />,
    );

    expect(getByText('Open to visitors', { exact: false })).toBeInTheDocument();
  });

  it('shows appointment when visits by appointment', () => {
    const { getByText } = render(
      <ProfileTagsList tags={[]} visitorPolicy={{ policy: 'appointment' }} isSpace />,
    );

    expect(getByText('Visitors after appointment', { exact: false })).toBeInTheDocument();
  });

  it('hides the visitor tag for non-space profiles', () => {
    const { queryByText } = render(
      <ProfileTagsList tags={[]} visitorPolicy={{ policy: 'open' }} isSpace={false} />,
    );

    expect(queryByText('Open to visitors', { exact: false })).not.toBeInTheDocument();
  });

  it('triggers callback when clicking closed visitor tag', () => {
    const callback = vi.fn();
    const { getByText } = render(
      <ProfileTagsList
        tags={[]}
        visitorPolicy={{ policy: 'closed' }}
        showVisitorModal={callback}
        isSpace
      />,
    );

    getByText('Visits currently not possible', { exact: false }).click();

    expect(callback).toBeCalled();
  });
});

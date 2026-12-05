import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import type { MapPin } from 'oa-shared';
import type { ReactNode } from 'react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vitest';
import { CardProfile } from './card-profile';

const renderInRouter = (ui: ReactNode) => {
  const Stub = createRoutesStub([{ path: '/', Component: () => <>{ui}</> }]);
  return render(<Stub />);
};

const pin = (isSpace: boolean, isContactable = true) =>
  ({
    id: 1,
    lat: 0,
    lng: 0,
    moderation: 'accepted',
    profile: {
      id: 1,
      username: 'a-user',
      displayName: 'A User',
      isContactable,
      type: { id: 1, name: isSpace ? 'space' : 'member', displayName: 'Type', isSpace },
    },
  }) as MapPin;

describe('CardProfile', () => {
  it('renders the member profile', async () => {
    const { findByTestId } = renderInRouter(<CardProfile item={pin(false)} />);

    expect(await findByTestId('CardDetailsMemberProfile')).toBeInTheDocument();
  });

  it('renders the space profile', async () => {
    const { findByTestId } = renderInRouter(<CardProfile item={pin(true)} />);

    expect(await findByTestId('CardDetailsSpaceProfile')).toBeInTheDocument();
  });

  it('shows the message link on pins of contactable profiles', async () => {
    const { findByText } = renderInRouter(<CardProfile item={pin(false)} />);

    expect(await findByText('Send Message')).toBeInTheDocument();
  });

  it('keeps the message link text dark so the map link colour does not apply', async () => {
    const { findByText } = renderInRouter(<CardProfile item={pin(false)} />);

    expect((await findByText('Send Message')).closest('a')).toHaveClass('text-primary-foreground!');
  });

  it('hides the message link when the profile is not contactable', async () => {
    const { findByTestId, queryByText } = renderInRouter(
      <CardProfile item={pin(false, false)} />,
    );

    await findByTestId('CardDetailsMemberProfile');
    expect(queryByText('Send Message')).not.toBeInTheDocument();
  });
});

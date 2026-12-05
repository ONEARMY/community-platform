import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import type { MapPin } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_LIST, MapCardList } from './map-card-list';

const list = Array.from(
  { length: 4 },
  (_, index) =>
    ({
      id: index + 1,
      lat: 0,
      lng: 0,
      moderation: 'accepted',
      profile: { type: { id: 1, name: 'member', displayName: 'Member' } },
    }) as MapPin,
);

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});

const defaultProps = {
  list,
  onPinClick: () => undefined,
  viewport: 'stories',
};

describe('MapCardList', () => {
  it('shows all items when no filtering is done', () => {
    const { getAllByTestId, getByText } = render(<MapCardList {...defaultProps} />);

    expect(getAllByTestId('CardListItem').length).toBe(4);
    expect(getByText('4 results in view')).toBeInTheDocument();
  });

  it('marks the selected pin', () => {
    const { getAllByTestId } = render(<MapCardList {...defaultProps} selectedPin={list[1]} />);

    expect(getAllByTestId('CardListItem-selected').length).toBe(1);
  });

  it('shows the no item label when the list is empty', () => {
    const { getByText } = render(<MapCardList {...defaultProps} list={[]} />);

    expect(getByText(EMPTY_LIST)).toBeInTheDocument();
  });
});

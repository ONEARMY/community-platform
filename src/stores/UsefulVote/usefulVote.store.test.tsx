import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { observer } from 'mobx-react';
import { SessionContext } from 'src/pages/common/SessionContext';
import { usefulService } from 'src/services/usefulService';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { UsefulVoteStoreProvider } from './usefulVote.store';
import { useUsefulVote } from './useUsefulVote';

vi.mock('src/services/usefulService');
vi.mock('src/common/Analytics', () => ({ trackEvent: vi.fn() }));

const UsefulVote = observer(() => {
  const { hasVoted, usefulCount, isLoading, toggle } = useUsefulVote('projects', 1, 3);

  return (
    <button type="button" disabled={isLoading} onClick={toggle}>
      {hasVoted ? 'Voted' : 'Not voted'}: {usefulCount}
    </button>
  );
});

const pageFor = (memberId: string) => (
  <SessionContext.Provider value={{ sub: memberId } as never}>
    <UsefulVoteStoreProvider key={memberId}>
      <UsefulVote />
    </UsefulVoteStoreProvider>
  </SessionContext.Provider>
);

describe('useful votes', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('lets a member vote and take it back on a page they opened directly', async () => {
    vi.mocked(usefulService.hasVoted).mockResolvedValue(false);
    const user = userEvent.setup();
    render(pageFor('member'));

    await waitFor(() => expect(screen.getByRole('button')).toBeEnabled());
    await user.click(screen.getByRole('button'));
    expect(await screen.findByText('Voted: 4')).toBeInTheDocument();
    expect(usefulService.add).toHaveBeenCalledWith('projects', 1);

    await user.click(screen.getByRole('button'));
    expect(await screen.findByText('Not voted: 3')).toBeInTheDocument();
    expect(usefulService.remove).toHaveBeenCalledWith('projects', 1);
  });

  it('checks again when a different member logs in', async () => {
    vi.mocked(usefulService.hasVoted).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const { rerender } = render(pageFor('first-member'));
    expect(await screen.findByText('Voted: 3')).toBeInTheDocument();

    rerender(pageFor('second-member'));

    expect(await screen.findByText('Not voted: 3')).toBeInTheDocument();
    expect(usefulService.hasVoted).toHaveBeenCalledTimes(2);
  });
});

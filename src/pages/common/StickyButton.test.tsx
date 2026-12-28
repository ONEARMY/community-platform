import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { MemoryRouter } from 'react-router';
import { SessionContext } from 'src/pages/common/SessionContext';
import { feedbackLabels, reportReasonLabels } from 'src/pages/Feedback/labels';
import { problemReportService } from 'src/services/problemReportService';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StickyButton } from './StickyButton';

vi.mock('src/services/problemReportService');

const renderAt = (path: string) => {
  window.history.pushState({}, '', path);

  return render(
    <ThemeProvider theme={theme}>
      <SessionContext.Provider value={{ sub: 'auth-id' } as any}>
        <MemoryRouter initialEntries={[path]}>
          <StickyButton />
        </MemoryRouter>
      </SessionContext.Provider>
    </ThemeProvider>,
  );
};

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Problem?' }));
  return within(await screen.findByRole('dialog', { name: feedbackLabels.title }));
};

const sendReport = async (
  user: ReturnType<typeof userEvent.setup>,
  dialog: ReturnType<typeof within>,
) => {
  await user.click(dialog.getByLabelText('Reason'));
  await user.click(await screen.findByRole('option', { name: reportReasonLabels.bug }));
  await user.type(dialog.getByLabelText('Details'), 'It broke');
  await user.click(dialog.getByRole('button', { name: 'Send report' }));
};

describe('StickyButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(problemReportService.send).mockResolvedValue(null);
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('opens the form over the page, for the page people are on', async () => {
    const user = userEvent.setup();
    renderAt('/library?sort=MostUsefulLastWeek');

    const dialog = await openDialog(user);
    const page = `${window.location.origin}/library?sort=MostUsefulLastWeek`;
    expect(dialog.getByText(page)).toBeInTheDocument();

    await sendReport(user, dialog);

    expect(await screen.findByText(feedbackLabels.sentTitle)).toBeInTheDocument();
    expect(vi.mocked(problemReportService.send).mock.calls[0][0].get('page')).toBe(page);
  });

  it('starts a new report the next time it opens', async () => {
    const user = userEvent.setup();
    renderAt('/library');

    await sendReport(user, await openDialog(user));
    await screen.findByText(feedbackLabels.sentTitle);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect((await openDialog(user)).getByLabelText('Details')).toHaveValue('');
  });

  it('keeps the form when the report fails', async () => {
    vi.mocked(problemReportService.send).mockResolvedValue('Something broke');
    const user = userEvent.setup();
    renderAt('/library');

    const dialog = await openDialog(user);
    await sendReport(user, dialog);

    expect(await dialog.findByRole('alert')).toHaveTextContent('Something broke');
    expect(dialog.getByLabelText('Details')).toHaveValue('It broke');
  });

  it('renders the short mobile label', () => {
    renderAt('/library?sort=MostUsefulLastWeek');

    expect(screen.getByText('Problem?')).toBeInTheDocument();
  });

  it.each(['/support', '/admin', '/feedback'])('is hidden on %s', (path) => {
    const { container } = renderAt(path);

    expect(container.querySelector('[data-cy=feedback]')).not.toBeInTheDocument();
  });
});

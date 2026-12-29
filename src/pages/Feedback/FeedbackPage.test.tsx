import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { FeedbackFormProps } from './FeedbackForm';
import { FeedbackPage } from './FeedbackPage';
import { feedbackLabels, reportReasonLabels } from './labels';

vi.mock('@/components/ui/turnstile', () => ({
  Turnstile: ({ onVerify }: { onVerify: (token: string) => void }) => (
    <button type="button" onClick={() => onVerify('token')}>
      Verify
    </button>
  ),
}));

const PAGE = 'https://example.com/library?sort=Newest';

const renderPage = (props: Partial<FeedbackFormProps> = {}) => {
  const onSend = vi.fn();
  render(
    <FeedbackPage
      page={PAGE}
      isLoggedIn
      turnstileSiteKey={null}
      isSending={false}
      onSend={onSend}
      {...props}
    />,
  );
  return { onSend, user: userEvent.setup() };
};

const fillIn = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByLabelText('Reason'));
  await user.click(await screen.findByRole('option', { name: reportReasonLabels.bug }));
  await user.type(screen.getByLabelText('Details'), 'It broke');
};

const send = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Send report' }));

describe('FeedbackPage', () => {
  it("doesn't ask logged-in members who they are", async () => {
    const { onSend, user } = renderPage();

    expect(screen.queryByLabelText('Your email')).not.toBeInTheDocument();
    expect(screen.getByText(PAGE)).toBeInTheDocument();
    expect(screen.queryByDisplayValue(PAGE)).not.toBeInTheDocument();

    await fillIn(user);
    await send(user);

    expect(Object.fromEntries(onSend.mock.calls[0][0])).toEqual({
      reason: 'bug',
      page: PAGE,
      details: 'It broke',
    });
  });

  it('asks logged-out visitors for an email and a human check', async () => {
    const { onSend, user } = renderPage({ isLoggedIn: false, turnstileSiteKey: 'site-key' });

    await fillIn(user);
    await send(user);
    expect(screen.getByText('Add your email address, like name@example.com.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Your email'), 'visitor@example.com');
    await send(user);
    expect(screen.getByText('Finish this check, then send your report.')).toBeInTheDocument();
    expect(onSend).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Verify' }));
    await send(user);
    expect(Object.fromEntries(onSend.mock.calls[0][0])).toMatchObject({
      email: 'visitor@example.com',
      'cf-turnstile-token': 'token',
    });
  });

  it('asks visitors to wait for the human check before it has loaded', async () => {
    const { onSend, user } = renderPage({ isLoggedIn: false });

    await fillIn(user);
    await user.type(screen.getByLabelText('Your email'), 'visitor@example.com');
    await send(user);

    expect(screen.getByText('Finish this check, then send your report.')).toBeInTheDocument();
    expect(onSend).not.toHaveBeenCalled();
  });

  it('shows what went wrong and keeps the form', () => {
    renderPage({ result: { isSent: false, error: 'Something broke' } });

    expect(screen.getByRole('alert')).toHaveTextContent('Something broke');
    expect(screen.getByRole('button', { name: 'Send report' })).toBeInTheDocument();
  });

  it('says thanks once the report is sent', () => {
    renderPage({ result: { isSent: true, error: null } });

    expect(screen.getByRole('heading', { name: feedbackLabels.sentTitle })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send report' })).not.toBeInTheDocument();
  });
});

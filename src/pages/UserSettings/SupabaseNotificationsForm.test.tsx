import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@theme-ui/core';
import { NotificationsPreferences } from 'oa-shared';
import { theme } from 'oa-themes';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { SupabaseNotificationsForm } from './SupabaseNotificationsForm';

const renderForm = (contentReach: NotificationsPreferences['contentReach']) => {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const initialValues = NotificationsPreferences.toFormData({
    comments: true,
    replies: true,
    researchUpdates: true,
    isUnsubscribed: false,
    contentReach,
  });

  const { container } = render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <SupabaseNotificationsForm
          initialValues={initialValues}
          isLoading={false}
          onSubmit={onSubmit}
          onUnsubscribe={vi.fn()}
        />
      </MemoryRouter>
    </ThemeProvider>,
  );

  const newsSwitch = container.querySelector('input[type="checkbox"]') as HTMLInputElement;
  return { onSubmit, newsSwitch };
};

describe('news emails setting', () => {
  it('shows someone who never chose as on, with Big updates ticked', () => {
    const { newsSwitch } = renderForm(null);

    expect(newsSwitch).toBeChecked();
    expect(document.querySelector('input[type="radio"][value="important"]')).toBeChecked();
    expect(screen.getByText('Keep me close')).toBeInTheDocument();
  });

  it('shows No emails as off', () => {
    const { newsSwitch } = renderForm('none');

    expect(newsSwitch).not.toBeChecked();
    expect(screen.queryByText('Big updates')).not.toBeInTheDocument();
  });

  it('saves no reach when the switch is turned off', async () => {
    const { onSubmit, newsSwitch } = renderForm('all');

    await userEvent.click(newsSwitch);
    await userEvent.click(screen.getByRole('button', { name: 'Update preferences' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0].contentReach).toBeNull();
  });
});

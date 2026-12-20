import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@theme-ui/core';
import { contentReachSettings } from 'oa-shared';
import { theme } from 'oa-themes';
import {
  createMemoryRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router';
import { emailPreferences as labels } from 'src/pages/SignUp/labels';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Index from 'src/routes/_.setup-email-preferences';

const mockSetPreferences = vi.fn();
const mockGetPreferences = vi.fn();

vi.mock('src/services/notificationsPreferencesService', () => ({
  notificationsPreferencesService: {
    getPreferences: (...args: unknown[]) => mockGetPreferences(...args),
    setPreferences: (...args: unknown[]) => mockSetPreferences(...args),
  },
}));

// Run the promise through the toast helper so the success/error/finally
// callbacks fire the same way they do at runtime.
const mockToastPromise = vi.fn(
  async (promise: Promise<unknown>, options: any) => {
    try {
      await promise;
      options.success?.();
    } catch (error) {
      options.error?.(error);
    } finally {
      options.finally?.();
    }
  },
);

vi.mock('src/common/Toast/useToast', () => ({
  useToast: () => ({ promise: mockToastPromise }),
}));

vi.mock('src/common/Toast/CustomToast', () => ({
  CustomToast: () => null,
}));

const renderRoute = () => {
  const router = createMemoryRouter(
    createRoutesFromElements(
      <>
        <Route path="/setup-email-preferences" element={<Index />} />
        <Route path="/settings/profile" element={<div>Profile page</div>} />
      </>,
    ),
    { initialEntries: ['/setup-email-preferences'] },
  );

  const result = render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );

  return { ...result, router };
};

const saved = (overrides: Record<string, unknown> = {}) => ({
  comments: true,
  replies: true,
  researchUpdates: true,
  isUnsubscribed: false,
  contentReach: null,
  ...overrides,
});

const submit = async () => {
  const button = screen.getByRole('button', { name: labels.submit });
  await waitFor(() => expect(button).toBeEnabled());
  await userEvent.click(button);
};

describe('setup-email-preferences route', () => {
  beforeEach(() => {
    mockGetPreferences.mockResolvedValue(saved());
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the email preferences onboarding screen', () => {
    renderRoute();

    expect(screen.getByText(labels.heading)).toBeInTheDocument();
    expect(screen.getByText(labels.subtitle)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: labels.submit }),
    ).toBeInTheDocument();
  });

  it('renders all three reach options with their descriptions', () => {
    renderRoute();

    for (const setting of contentReachSettings) {
      expect(screen.getByText(setting.preferencesLabel)).toBeInTheDocument();
      expect(screen.getByText(setting.description)).toBeInTheDocument();
    }
    expect(screen.getByText('All updates')).toBeInTheDocument();
    expect(screen.getByText('Big updates')).toBeInTheDocument();
    expect(screen.getByText('No emails')).toBeInTheDocument();
  });

  it('preselects Big updates for someone who never chose', async () => {
    const { container } = renderRoute();

    await waitFor(() => {
      expect(
        container.querySelector('[data-cy="email-preference-important"] input'),
      ).toBeChecked();
    });
  });

  it("preselects a member's current setting", async () => {
    mockGetPreferences.mockResolvedValue(saved({ contentReach: 'all' }));

    const { container } = renderRoute();

    await waitFor(() => {
      expect(
        container.querySelector('[data-cy="email-preference-all"] input'),
      ).toBeChecked();
    });
  });

  it('saves preferences and navigates to the profile page on success', async () => {
    mockSetPreferences.mockResolvedValue({ ok: true });

    const { router } = renderRoute();

    await submit();

    await waitFor(() => {
      expect(mockSetPreferences).toHaveBeenCalledWith({
        comments: true,
        replies: true,
        researchUpdates: true,
        isUnsubscribed: false,
        contentReach: { value: 'important', label: 'important' },
      });
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/settings/profile');
    });
  });

  it("keeps a member's other email settings", async () => {
    mockGetPreferences.mockResolvedValue(saved({ comments: false, replies: false }));
    mockSetPreferences.mockResolvedValue({ ok: true });

    renderRoute();

    await submit();

    await waitFor(() => {
      expect(mockSetPreferences).toHaveBeenCalledWith(
        expect.objectContaining({ comments: false, replies: false, researchUpdates: true }),
      );
    });
  });

  it('saves No emails as no reach', async () => {
    mockSetPreferences.mockResolvedValue({ ok: true });

    const { container } = renderRoute();

    await userEvent.click(
      container.querySelector('[data-cy="email-preference-none"]') as HTMLElement,
    );
    await submit();

    await waitFor(() => {
      expect(mockSetPreferences).toHaveBeenCalledWith(
        expect.objectContaining({ contentReach: null }),
      );
    });
  });

  it('still navigates to the profile page when saving fails', async () => {
    mockSetPreferences.mockRejectedValue(new Error('boom'));

    const { router } = renderRoute();

    await submit();

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/settings/profile');
    });
  });
});

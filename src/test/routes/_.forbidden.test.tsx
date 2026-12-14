import { getForbiddenMessage } from 'src/pages/Forbidden/labels';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { createMemoryRouter, RouterProvider } from 'react-router';
import Index, { loader } from 'src/routes/_.forbidden';
import { describe, expect, it, vi } from 'vitest';

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({ client: {} }),
}));

vi.mock('src/services/tenantSettingsService.server', () => ({
  TenantSettingsService: class {
    get = async () => ({ emailFrom: 'test@example.com' });
  },
}));

const renderRoute = (path: string) => {
  const router = createMemoryRouter([{ path: '/forbidden', element: <Index />, loader }], {
    initialEntries: [path],
  });

  render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
};

describe('forbidden route', () => {
  it('shows the default message without page details', async () => {
    renderRoute('/forbidden');

    const { body, actionLabel } = getForbiddenMessage(null);

    expect(await screen.findByText(body)).toBeInTheDocument();
    expect(screen.getByText(actionLabel)).toBeInTheDocument();
  });

  it('shows the early-access message for research-create', async () => {
    renderRoute('/forbidden?page=research-create');

    const { body, actionLabel } = getForbiddenMessage('research-create');

    expect(await screen.findByText(body)).toBeInTheDocument();
    expect(screen.getByText(actionLabel)).toBeInTheDocument();
  });

  it('shows a plain permission message for news-create', async () => {
    renderRoute('/forbidden?page=news-create');

    const { body, actionLabel } = getForbiddenMessage('news-create');

    expect(await screen.findByText(body)).toBeInTheDocument();
    expect(screen.getByText(actionLabel)).toBeInTheDocument();
  });
});

import '@testing-library/jest-dom/vitest';

import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SettingsPageAmbassador } from './SettingsPageAmbassador';
import { ambassadorService } from './services/ambassador.service';

vi.mock('./services/ambassador.service', () => ({
  ambassadorService: { getCode: vi.fn() },
}));
vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

describe('SettingsPageAmbassador', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the share link with the member code', async () => {
    vi.mocked(ambassadorService.getCode).mockResolvedValue('DAVE-X4K2');

    render(<SettingsPageAmbassador />);

    expect(
      await screen.findByText(`${window.location.origin}/support?ref=DAVE-X4K2`),
    ).toBeInTheDocument();
  });

  it('explains what to do when the link fails to load', async () => {
    vi.mocked(ambassadorService.getCode).mockRejectedValue(new Error('500'));

    render(<SettingsPageAmbassador />);

    expect(
      await screen.findByText("We couldn't load your link. Refresh the page to try again."),
    ).toBeInTheDocument();
  });
});

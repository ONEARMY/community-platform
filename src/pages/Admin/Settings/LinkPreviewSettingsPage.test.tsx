import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LinkPreviewSettingsPage } from './LinkPreviewSettingsPage';

const mockSave = vi.hoisted(() => vi.fn());

vi.mock('./useSaveSettings', () => ({
  useSaveSettings: () => ({ save: mockSave, submitting: false }),
}));

const setup = (socialSiteDescription: string) => {
  render(
    <MemoryRouter>
      <LinkPreviewSettingsPage
        socialSiteDescription={socialSiteDescription}
        siteDescription="A community"
      />
    </MemoryRouter>,
  );

  return screen.getByLabelText('Link preview description');
};

describe('LinkPreviewSettingsPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('saves a description, with the site description as the placeholder', async () => {
    const field = setup('');
    expect(field).toHaveAttribute('placeholder', 'A community');

    await userEvent.type(field, 'People sharing ideas');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mockSave).toHaveBeenCalledWith({ socialSiteDescription: 'People sharing ideas' });
  });

  it('can be cleared', async () => {
    await userEvent.clear(setup('People sharing ideas'));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mockSave).toHaveBeenCalledWith({ socialSiteDescription: '' });
  });
});

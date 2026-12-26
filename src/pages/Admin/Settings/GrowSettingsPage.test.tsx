import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GrowSettingsPage } from './GrowSettingsPage';

const mockSave = vi.hoisted(() => vi.fn());

vi.mock('./useSaveSettings', () => ({
  useSaveSettings: () => ({ save: mockSave, submitting: false }),
}));
vi.mock('src/pages/common/ImagePicker/ImagePickerDialog', () => ({
  ImagePickerDialog: () => null,
}));

const photo = (n: number) => `https://example.com/photo-${n}.jpg`;

describe('GrowSettingsPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('removes a photo and saves the rest', async () => {
    render(<GrowSettingsPage growPhotos={[photo(1), photo(2)]} shareMessage="Hi" />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mockSave).toHaveBeenCalledWith({ growPhotos: [photo(2)], shareMessage: 'Hi' });
  });

  it('saves a new message', async () => {
    render(<GrowSettingsPage growPhotos={[]} shareMessage="Hi" />, { wrapper: MemoryRouter });

    await userEvent.clear(screen.getByLabelText('Message'));
    await userEvent.type(screen.getByLabelText('Message'), 'Come and join us');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mockSave).toHaveBeenCalledWith({ growPhotos: [], shareMessage: 'Come and join us' });
  });

  it('stops adding photos at six', () => {
    render(<GrowSettingsPage growPhotos={[1, 2, 3, 4, 5, 6].map(photo)} shareMessage="" />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByRole('button', { name: 'Add photo' })).toBeDisabled();
  });
});

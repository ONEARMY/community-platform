import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SharePageSettingsPage } from './SharePageSettingsPage';

const mockSave = vi.hoisted(() => vi.fn());

vi.mock('./useSaveSettings', () => ({
  useSaveSettings: () => ({ save: mockSave, submitting: false }),
}));
vi.mock('src/pages/common/ImagePicker/ImagePickerDialog', () => ({
  ImagePickerDialog: () => null,
}));

const photo = (n: number) => `https://example.com/photo-${n}.jpg`;

describe('SharePageSettingsPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('removes a photo and saves the rest', async () => {
    render(<SharePageSettingsPage sharePhotos={[photo(1), photo(2)]} shareMessage="Hi" />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mockSave).toHaveBeenCalledWith({ sharePhotos: [photo(2)], shareMessage: 'Hi' });
  });

  it('saves a new message', async () => {
    render(<SharePageSettingsPage sharePhotos={[]} shareMessage="Hi" />);

    await userEvent.clear(screen.getByLabelText('Message'));
    await userEvent.type(screen.getByLabelText('Message'), 'Come and join us');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(mockSave).toHaveBeenCalledWith({ sharePhotos: [], shareMessage: 'Come and join us' });
  });

  it('stops adding photos at six', () => {
    render(<SharePageSettingsPage sharePhotos={[1, 2, 3, 4, 5, 6].map(photo)} shareMessage="" />);

    expect(screen.getByRole('button', { name: 'Add photo' })).toBeDisabled();
  });
});

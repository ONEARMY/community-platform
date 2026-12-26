import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import type { SiteMeta } from 'src/utils/seo.utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LinkPreviewSettingsPage } from './LinkPreviewSettingsPage';

const mockSave = vi.hoisted(() => vi.fn());

const storage = 'https://db.supabase.co/storage/v1/object/public/precious-plastic';
const pickedImage = `${storage}/settings/link-previews/new.webp`;

vi.mock('./useSaveSettings', () => ({
  useSaveSettings: () => ({ save: mockSave, submitting: false }),
}));
vi.mock('./CropPictureDialog', () => ({
  CropPictureDialog: ({ imageUrl, onCrop }: { imageUrl: string; onCrop: (url: string) => void }) => (
    <button type="button" onClick={() => onCrop(`${imageUrl}?crop=0,0,1,0.5`)}>
      Crop
    </button>
  ),
}));
vi.mock('src/pages/common/ImagePicker/ImagePickerDialog', () => ({
  ImagePickerDialog: ({ open, onSelect }: { open: boolean; onSelect: (url: string) => void }) =>
    open && (
      <button type="button" onClick={() => onSelect(pickedImage)}>
        Pick
      </button>
    ),
}));

const setup = (settings: SiteMeta = {}) =>
  render(
    <MemoryRouter>
      <LinkPreviewSettingsPage
        site={{
          siteName: 'Precious Plastic',
          siteDescription: 'A community',
          origin: 'http://localhost',
          imageBucket: 'precious-plastic',
          growPhoto: `${storage}/settings/grow/first.webp`,
          ...settings,
        }}
      />
    </MemoryRouter>,
  );

const openPreview = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'See link preview' }));
  return screen.getByRole('dialog', { name: 'Link preview' });
};
const closePreview = () => userEvent.click(screen.getByRole('button', { name: 'Close' }));
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));

describe('LinkPreviewSettingsPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows what people see when nothing is set', async () => {
    setup();

    expect(screen.getByLabelText('Link preview title')).toHaveAttribute(
      'placeholder',
      'Precious Plastic',
    );
    expect(screen.getByLabelText('Link preview description')).toHaveAttribute(
      'placeholder',
      'A community',
    );
    const preview = await openPreview();
    expect(preview).toHaveTextContent('Precious Plastic');
    expect(preview).toHaveTextContent('A community');
    expect(screen.getByAltText('Link preview')).toHaveAttribute(
      'src',
      'http://localhost/api/preview-image/settings/grow/first.webp',
    );
  });

  it('previews the changes before saving them', async () => {
    setup();

    await userEvent.type(screen.getByLabelText('Link preview title'), 'Join us');
    await userEvent.type(screen.getByLabelText('Link preview description'), 'Sharing ideas');
    await userEvent.click(screen.getByRole('button', { name: 'Choose picture' }));
    await userEvent.click(screen.getByRole('button', { name: 'Pick' }));
    await userEvent.click(screen.getByRole('button', { name: 'Crop' }));

    const preview = await openPreview();
    expect(preview).toHaveTextContent('Join us');
    expect(preview).toHaveTextContent('Sharing ideas');
    expect(screen.getByAltText('Link preview')).toHaveAttribute(
      'src',
      'http://localhost/api/preview-image/settings/link-previews/new.webp?crop=0,0,1,0.5',
    );

    expect(mockSave).not.toHaveBeenCalled();

    await closePreview();
    await save();

    expect(mockSave).toHaveBeenCalledWith({
      socialSiteTitle: 'Join us',
      socialSiteImage: `${pickedImage}?crop=0,0,1,0.5`,
      socialSiteDescription: 'Sharing ideas',
    });
  });

  it('highlights text that is too short', async () => {
    setup();

    expect(screen.getByText('16 / 90. Use at least 30.')).toBeInTheDocument();
    expect(screen.getByText('11 / 200. Use at least 55.')).toBeInTheDocument();

    await userEvent.type(
      screen.getByLabelText('Link preview title'),
      'Join the Precious Plastic community',
    );

    expect(screen.getByText('35 / 90')).toBeInTheDocument();
  });

  it('can be cleared', async () => {
    setup({
      socialSiteTitle: 'Join us',
      socialSiteImage: pickedImage,
      socialSiteDescription: 'Sharing ideas',
    });

    await userEvent.clear(screen.getByLabelText('Link preview title'));
    await userEvent.clear(screen.getByLabelText('Link preview description'));
    await userEvent.click(screen.getByRole('button', { name: 'Remove picture' }));
    await save();

    expect(mockSave).toHaveBeenCalledWith({
      socialSiteTitle: '',
      socialSiteImage: '',
      socialSiteDescription: '',
    });
  });
});

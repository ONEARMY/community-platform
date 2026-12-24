import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CropPictureDialog } from './CropPictureDialog';

const imageUrl = 'https://example.com/square.webp';

const setup = (url = imageUrl) => {
  const onCrop = vi.fn();
  render(<CropPictureDialog imageUrl={url} onClose={vi.fn()} onCrop={onCrop} />);

  const image = document.querySelector(`img[src="${url}"]`) as HTMLImageElement;
  Object.defineProperties(image, { naturalWidth: { value: 1000 }, naturalHeight: { value: 1000 } });
  fireEvent.load(image);

  return onCrop;
};

const useCrop = () => userEvent.click(screen.getByRole('button', { name: 'Use this crop' }));

describe('CropPictureDialog', () => {
  it('starts with the middle of the picture, in the shape of a link preview', async () => {
    const onCrop = setup();

    await useCrop();

    expect(onCrop).toHaveBeenCalledWith(`${imageUrl}?crop=0,0.2375,1,0.525`);
  });

  it('moves with the arrow keys and stops at the edge', async () => {
    const onCrop = setup();

    screen.getByRole('button', { name: 'Move picture' }).focus();
    await userEvent.keyboard('{ArrowUp>20/}');
    await useCrop();

    expect(onCrop).toHaveBeenCalledWith(`${imageUrl}?crop=0,0,1,0.525`);
  });

  it('zooms in around the middle', async () => {
    const onCrop = setup();

    fireEvent.change(screen.getByLabelText('Zoom'), { target: { value: '2' } });
    await useCrop();

    expect(onCrop).toHaveBeenCalledWith(`${imageUrl}?crop=0.25,0.3688,0.5,0.2625`);
  });

  it('starts from the saved crop', async () => {
    const onCrop = setup(`${imageUrl}?crop=0,0.1,1,0.525`);

    await useCrop();

    expect(onCrop).toHaveBeenCalledWith(`${imageUrl}?crop=0,0.1,1,0.525`);
  });
});

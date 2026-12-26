import '@testing-library/jest-dom/vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import type { MediaWithPublicUrl } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageInput } from './image-input';
import { isImageValid } from './is-image-valid';
import { imageInputLabels } from './image-input-labels';

vi.mock('./is-image-valid', () => ({
  isImageValid: vi.fn(),
}));

const image = {
  id: 'image-1',
  path: 'images/image-1.png',
  fullPath: 'library/images/image-1.png',
  publicUrl: 'https://example.com/image-1.png',
} as MediaWithPublicUrl;

const getCornerChip = (container: HTMLElement) =>
  container.querySelector('[data-cy="image-delete-corner"]');

const getFile = (size?: number) => {
  const file = new File(['image'], 'photo.jpg', { type: 'image/jpeg' });
  if (size !== undefined) {
    Object.defineProperty(file, 'size', { value: size });
  }
  return file;
};

describe('ImageInput', () => {
  beforeEach(() => {
    vi.mocked(isImageValid).mockReset();
    URL.createObjectURL = vi.fn(() => 'blob:image-preview');
    URL.revokeObjectURL = vi.fn();
  });

  it('renders the upload prompt and no delete control when there is no image', () => {
    const { container, getByText, queryByTestId } = render(<ImageInput onFilesChange={vi.fn()} />);

    expect(getByText(imageInputLabels.upload)).toBeInTheDocument();
    expect(queryByTestId('delete-image')).toBeNull();
    expect(getCornerChip(container)).toBeNull();
  });

  it('renders a hidden file input that accepts the image formats', () => {
    const { getByTestId } = render(<ImageInput onFilesChange={vi.fn()} />);

    const input = getByTestId('image-input');

    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAttribute('accept', '.jpeg,.jpg,.png,.gif,.svg,.webp');
  });

  it('renders the hover overlay and no corner chip when deleteVariant is omitted', () => {
    const { container, getByTestId } = render(
      <ImageInput onFilesChange={vi.fn()} image={image} />,
    );

    expect(getByTestId('delete-image')).toBeInTheDocument();
    expect(getCornerChip(container)).toBeNull();
    expect(container.querySelector('img')).toHaveAttribute('src', image.publicUrl);
  });

  it('renders the corner chip when deleteVariant is cornerIcon', () => {
    const { container } = render(
      <ImageInput onFilesChange={vi.fn()} image={image} deleteVariant="cornerIcon" />,
    );

    expect(getCornerChip(container)).toBeInTheDocument();
  });

  it('deletes the image from the hover overlay without opening the file picker', () => {
    const onFilesChange = vi.fn();
    const { getByTestId } = render(
      <ImageInput onFilesChange={onFilesChange} image={image} />,
    );
    const input = getByTestId('image-input');
    const clickSpy = vi.spyOn(input, 'click');

    fireEvent.click(getByTestId('delete-image'));

    expect(onFilesChange).toHaveBeenCalledWith(undefined);
    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('deletes the image from the corner chip', () => {
    const onFilesChange = vi.fn();
    const { container } = render(
      <ImageInput onFilesChange={onFilesChange} image={image} deleteVariant="cornerIcon" />,
    );

    fireEvent.click(getCornerChip(container)!);

    expect(onFilesChange).toHaveBeenCalledWith(undefined);
  });

  it('rejects files over the default 10MB limit', () => {
    const onFilesChange = vi.fn();
    const onError = vi.fn();
    const { getByTestId } = render(
      <ImageInput onFilesChange={onFilesChange} onError={onError} />,
    );

    fireEvent.change(getByTestId('image-input'), {
      target: { files: [getFile(10 * 1024 * 1024 + 1)] },
    });

    expect(onError).toHaveBeenCalledWith(imageInputLabels.tooLarge('10'));
    expect(onFilesChange).not.toHaveBeenCalled();
    expect(isImageValid).not.toHaveBeenCalled();
  });

  it('uses a custom maxFileSize when given', () => {
    const onError = vi.fn();
    const { getByTestId } = render(
      <ImageInput onFilesChange={vi.fn()} onError={onError} maxFileSize={1024 * 1024} />,
    );

    fireEvent.change(getByTestId('image-input'), {
      target: { files: [getFile(1024 * 1024 + 1)] },
    });

    expect(onError).toHaveBeenCalledWith(imageInputLabels.tooLarge('1'));
  });

  it('rejects files that are not valid images', async () => {
    vi.mocked(isImageValid).mockRejectedValue(new Error('invalid'));
    const onFilesChange = vi.fn();
    const onError = vi.fn();
    const { getByTestId } = render(
      <ImageInput onFilesChange={onFilesChange} onError={onError} />,
    );

    fireEvent.change(getByTestId('image-input'), {
      target: { files: [getFile()] },
    });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(imageInputLabels.invalidImage);
    });
    expect(onFilesChange).not.toHaveBeenCalled();
  });

  it('shows a preview and reports a valid image', async () => {
    const file = getFile();
    vi.mocked(isImageValid).mockResolvedValue(undefined);
    const onFilesChange = vi.fn();
    const { container, getByTestId } = render(<ImageInput onFilesChange={onFilesChange} />);

    fireEvent.change(getByTestId('image-input'), {
      target: { files: [file] },
    });

    await waitFor(() => {
      expect(onFilesChange).toHaveBeenCalledWith(file);
    });
    expect(isImageValid).toHaveBeenCalledWith(file);
    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    expect(container.querySelector('img')).toHaveAttribute('src', 'blob:image-preview');
  });

  it('revokes the preview object URL on unmount', async () => {
    vi.mocked(isImageValid).mockResolvedValue(undefined);
    const { getByTestId, unmount } = render(<ImageInput onFilesChange={vi.fn()} />);

    fireEvent.change(getByTestId('image-input'), {
      target: { files: [getFile()] },
    });

    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalled();
    });

    unmount();

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:image-preview');
  });
});

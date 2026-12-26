import '@testing-library/jest-dom/vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import type { MediaWithPublicUrl } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isImageValid } from './is-image-valid';
import { imageInputLabels } from './image-input-labels';
import { MultipleImageInput } from './multiple-image-input';

vi.mock('./is-image-valid', () => ({
  isImageValid: vi.fn(),
}));

const images = [
  {
    id: '1',
    path: 'pictures/1.jpg',
    fullPath: 'pictures/1.jpg',
    publicUrl: 'https://example.com/pictures/1.jpg',
  },
  {
    id: '2',
    path: 'pictures/2.jpg',
    fullPath: 'pictures/2.jpg',
    publicUrl: 'https://example.com/pictures/2.jpg',
  },
] as MediaWithPublicUrl[];

const getFile = (name = 'a.jpg', size?: number) => {
  const file = new File(['image'], name, { type: 'image/jpeg' });
  if (size !== undefined) {
    Object.defineProperty(file, 'size', { value: size });
  }
  return file;
};

describe('MultipleImageInput', () => {
  beforeEach(() => {
    vi.mocked(isImageValid).mockReset();
  });

  it('renders the upload button while below the maximum', () => {
    const { getByRole, getAllByTestId, getByTestId } = render(
      <MultipleImageInput
        images={images}
        maxImages={4}
        buttonLabel="Upload 1-4 pictures"
        onFilesSelect={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(getByRole('button', { name: 'Upload 1-4 pictures' })).toBeInTheDocument();
    expect(getAllByTestId('multiple-image-input-thumbnail')).toHaveLength(2);
    expect(getByTestId('multiple-image-input')).toHaveAttribute('multiple');
  });

  it('hides the upload button at the maximum and deletes by index', () => {
    const onDelete = vi.fn();
    const { queryByText, queryByRole, getAllByTestId } = render(
      <MultipleImageInput
        images={images}
        maxImages={2}
        buttonLabel="Upload 1-4 pictures"
        onFilesSelect={vi.fn()}
        onDelete={onDelete}
      />,
    );

    expect(queryByText('Upload 1-4 pictures')).not.toBeInTheDocument();
    expect(queryByRole('button', { name: 'Upload 1-4 pictures' })).not.toBeInTheDocument();

    fireEvent.click(getAllByTestId('delete-image')[1]);
    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it('shows a spinner and disables the upload button while uploading', () => {
    const { getByRole, queryByText } = render(
      <MultipleImageInput
        images={[]}
        maxImages={4}
        buttonLabel="Upload 1-4 pictures"
        isUploading
        onFilesSelect={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(queryByText('Upload 1-4 pictures')).not.toBeInTheDocument();
    expect(getByRole('status')).toBeInTheDocument();
    expect(getByRole('button')).toBeDisabled();
  });

  it('rejects more files than the remaining slots', () => {
    const onFilesSelect = vi.fn();
    const onError = vi.fn();
    const { getByTestId } = render(
      <MultipleImageInput
        images={images}
        maxImages={3}
        buttonLabel="Upload 1-4 pictures"
        onFilesSelect={onFilesSelect}
        onDelete={vi.fn()}
        onError={onError}
      />,
    );

    const file = getFile();
    fireEvent.change(getByTestId('multiple-image-input'), {
      target: { files: [file, file] },
    });

    expect(onError).toHaveBeenCalledWith(imageInputLabels.tooMany(3));
    expect(onFilesSelect).not.toHaveBeenCalled();
    expect(isImageValid).not.toHaveBeenCalled();
  });

  it('rejects files over the default 10MB limit', () => {
    const onFilesSelect = vi.fn();
    const onError = vi.fn();
    const { getByTestId } = render(
      <MultipleImageInput
        images={images}
        maxImages={3}
        buttonLabel="Upload 1-4 pictures"
        onFilesSelect={onFilesSelect}
        onDelete={vi.fn()}
        onError={onError}
      />,
    );

    fireEvent.change(getByTestId('multiple-image-input'), {
      target: { files: [getFile('large.jpg', 10 * 1024 * 1024 + 1)] },
    });

    expect(onError).toHaveBeenCalledWith(imageInputLabels.tooLarge('10'));
    expect(onFilesSelect).not.toHaveBeenCalled();
    expect(isImageValid).not.toHaveBeenCalled();
  });

  it('rejects files that are not valid images', async () => {
    vi.mocked(isImageValid).mockRejectedValue(new Error('invalid'));
    const onFilesSelect = vi.fn();
    const onError = vi.fn();
    const { getByTestId } = render(
      <MultipleImageInput
        images={[]}
        maxImages={4}
        buttonLabel="Upload 1-4 pictures"
        onFilesSelect={onFilesSelect}
        onDelete={vi.fn()}
        onError={onError}
      />,
    );

    fireEvent.change(getByTestId('multiple-image-input'), {
      target: { files: [getFile()] },
    });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(imageInputLabels.invalidImage);
    });
    expect(onFilesSelect).not.toHaveBeenCalled();
  });

  it('passes valid selected files to onFilesSelect', async () => {
    vi.mocked(isImageValid).mockResolvedValue(undefined);
    const onFilesSelect = vi.fn();
    const { getByTestId } = render(
      <MultipleImageInput
        images={images}
        maxImages={4}
        buttonLabel="Upload 1-4 pictures"
        onFilesSelect={onFilesSelect}
        onDelete={vi.fn()}
      />,
    );
    const files = [getFile('a.jpg'), getFile('b.jpg')];

    fireEvent.change(getByTestId('multiple-image-input'), { target: { files } });

    await waitFor(() => {
      expect(onFilesSelect).toHaveBeenCalledWith(files);
    });
    expect(isImageValid).toHaveBeenCalledTimes(2);
  });
});

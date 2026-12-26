import '@testing-library/jest-dom/vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageGallery, type ImageGalleryImage } from './image-gallery';

const testImages: ImageGalleryImage[] = [
  { downloadUrl: '/gallery/one.jpg', thumbnailUrl: '/gallery/one-thumb.jpg', alt: 'One' },
  { downloadUrl: '/gallery/two.jpg', thumbnailUrl: '/gallery/two-thumb.jpg', alt: 'Two' },
  { downloadUrl: '/gallery/three.jpg', thumbnailUrl: '/gallery/three-thumb.jpg', alt: 'Three' },
];

const photoSwipeOptions = {
  getViewportSizeFn: () => ({ x: 200, y: 200 }),
};

type WindowWithPhotoSwipe = Window & { pswp?: { destroy: () => void } };

const destroyPhotoSwipe = () => {
  const pswpWindow = window as WindowWithPhotoSwipe;

  if (pswpWindow.pswp) {
    pswpWindow.pswp.destroy();
    delete pswpWindow.pswp;
  }
};

describe('ImageGallery', () => {
  beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  beforeEach(destroyPhotoSwipe);

  it('renders nothing without images', () => {
    const { container } = render(<ImageGallery images={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders the first image and a thumbnail for each image', () => {
    const { getByTestId, getAllByTestId } = render(<ImageGallery images={testImages} />);

    const mainImage = getByTestId('active-image');
    expect(mainImage).toHaveAttribute('src', testImages[0].downloadUrl);
    expect(mainImage).toHaveAttribute('alt', testImages[0].alt);

    const thumbnails = getAllByTestId('thumbnail');
    expect(thumbnails).toHaveLength(testImages.length);
    expect(thumbnails[0].querySelector('img')).toHaveAttribute('src', testImages[0].thumbnailUrl);
    expect(thumbnails[0]).toHaveAttribute('aria-current', 'true');
    expect(thumbnails[1]).not.toHaveAttribute('aria-current');
  });

  it('falls back to the full image when there is no thumbnail url', () => {
    const { getAllByTestId, getByTestId } = render(
      <ImageGallery
        images={[{ downloadUrl: '/gallery/one.jpg', alt: 'One' }, testImages[1]]}
      />,
    );

    expect(getAllByTestId('thumbnail')[0].querySelector('img')).toHaveAttribute(
      'src',
      '/gallery/one.jpg',
    );
  });

  it('renders the correct image after clicking a thumbnail', () => {
    const { getByTestId, getAllByTestId } = render(<ImageGallery images={testImages} />);
    const mainImage = getByTestId('active-image');
    const thumbnails = getAllByTestId('thumbnail');

    fireEvent.click(thumbnails[1]);

    expect(mainImage).toHaveAttribute('src', testImages[1].downloadUrl);
    expect(thumbnails[1]).toHaveAttribute('aria-current', 'true');
    expect(thumbnails[0]).not.toHaveAttribute('aria-current');

    fireEvent.click(thumbnails[2]);

    expect(mainImage).toHaveAttribute('src', testImages[2].downloadUrl);
    expect(thumbnails[2]).toHaveAttribute('aria-current', 'true');
    expect(thumbnails[1]).not.toHaveAttribute('aria-current');
  });

  it('falls back to the first image when the image list shrinks', async () => {
    const { findByRole, getByTestId, getAllByTestId, rerender } = render(
      <ImageGallery images={testImages} photoSwipeOptions={photoSwipeOptions} />,
    );

    fireEvent.click(getAllByTestId('thumbnail')[2]);
    expect(getByTestId('active-image')).toHaveAttribute('src', testImages[2].downloadUrl);

    rerender(
      <ImageGallery images={testImages.slice(0, 2)} photoSwipeOptions={photoSwipeOptions} />,
    );

    expect(getByTestId('active-image')).toHaveAttribute('src', testImages[0].downloadUrl);
    const thumbnails = getAllByTestId('thumbnail');
    expect(thumbnails).toHaveLength(2);
    expect(thumbnails[0]).toHaveAttribute('aria-current', 'true');

    fireEvent.click(getByTestId('active-image'));

    const dialog = await findByRole('dialog');
    await waitFor(() => {
      const activeGroup = Array.from(dialog.querySelectorAll('[role="group"]')).find(
        (group) => group.getAttribute('aria-hidden') === 'false',
      );
      expect(
        activeGroup?.querySelector('img.pswp__img:not(.pswp__img--placeholder)'),
      ).toHaveAttribute('src', testImages[0].downloadUrl);
    });
  });

  it('hides thumbnails for a single image', () => {
    const { queryByTestId, getByTestId } = render(<ImageGallery images={[testImages[0]]} />);

    expect(getByTestId('active-image')).toBeInTheDocument();
    expect(queryByTestId('thumbnail')).not.toBeInTheDocument();
  });

  it('crops images by default and contains them with allowPortrait', () => {
    const { getAllByTestId, getByTestId, rerender } = render(
      <ImageGallery images={testImages} />,
    );

    expect(getByTestId('active-image')).toHaveClass('object-cover');
    expect(getAllByTestId('thumbnail')[0].querySelector('img')).toHaveClass('object-cover');

    rerender(<ImageGallery images={testImages} allowPortrait />);

    expect(getByTestId('active-image')).toHaveClass('object-contain');
    expect(getAllByTestId('thumbnail')[0].querySelector('img')).toHaveClass('object-contain');
  });

  it('drops the 16:9 frame for wide images when allowPortrait is enabled', () => {
    const { getByTestId } = render(
      <ImageGallery images={[testImages[0]]} allowPortrait photoSwipeOptions={photoSwipeOptions} />,
    );
    const mainImage = getByTestId('active-image');
    const frame = mainImage.parentElement?.parentElement;

    expect(mainImage).toHaveClass('h-full');
    expect(frame).toHaveClass('aspect-video');

    Object.defineProperty(mainImage, 'naturalWidth', { value: 1600, configurable: true });
    Object.defineProperty(mainImage, 'naturalHeight', { value: 600, configurable: true });

    fireEvent.load(mainImage);

    expect(mainImage).toHaveClass('h-auto');
    expect(frame).not.toHaveClass('aspect-video');
    expect(frame).not.toHaveClass('bg-muted');
  });

  it('opens the PhotoSwipe lightbox with the active image', async () => {
    const { findByRole, getByTestId } = render(
      <ImageGallery images={testImages} photoSwipeOptions={photoSwipeOptions} />,
    );

    const mainImage = getByTestId('active-image');
    expect(mainImage).toBeInTheDocument();

    fireEvent.click(mainImage);

    const lightboxDialog = await findByRole('dialog');
    expect(lightboxDialog).toBeInTheDocument();

    const group = await findByRole('group', { hidden: false });
    expect(group).toBeInTheDocument();

    await waitFor(() => {
      const image = group.querySelector('img.pswp__img:not(.pswp__img--placeholder)');
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute('src', testImages[0].downloadUrl);
    });
  });

  it('opens PhotoSwipe on the selected thumbnail image', async () => {
    const { findByRole, getByTestId, getAllByTestId } = render(
      <ImageGallery images={testImages} photoSwipeOptions={photoSwipeOptions} />,
    );

    fireEvent.click(getAllByTestId('thumbnail')[1]);
    fireEvent.click(getByTestId('active-image'));

    const lightboxDialog = await findByRole('dialog');
    expect(lightboxDialog).toBeInTheDocument();

    await waitFor(() => {
      const activeGroup = Array.from(
        lightboxDialog.querySelectorAll('[role="group"]'),
      ).find((group) => group.getAttribute('aria-hidden') === 'false');
      expect(activeGroup).toBeInTheDocument();
      const image = activeGroup?.querySelector('img.pswp__img:not(.pswp__img--placeholder)');
      expect(image).toHaveAttribute('src', testImages[1].downloadUrl);
    });
  });
});

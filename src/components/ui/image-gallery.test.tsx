import '@testing-library/jest-dom/vitest';

import { act, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type PhotoSwipe from 'photoswipe';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ImageGallery } from './image-gallery';

const testImages = Array.from({ length: 3 }, (_, index) => ({
  downloadUrl: `/image-${index}.jpg`,
  thumbnailUrl: `/thumbnail-${index}.jpg`,
  alt: `Image ${index + 1}`,
}));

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

  beforeEach(() => {
    const photoSwipeWindow = window as Window & { pswp?: PhotoSwipe };
    photoSwipeWindow.pswp?.destroy();
    delete photoSwipeWindow.pswp;
  });

  it('handles empty image prop', () => {
    const { container } = render(<ImageGallery images={undefined} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders correct image after clicking in its thumbnail', async () => {
    const { getByTestId, getAllByTestId } = render(<ImageGallery images={testImages} />);
    const mainImage = getByTestId('active-image');
    expect(mainImage).toBeInTheDocument();

    const thumbnails = getAllByTestId('thumbnail');
    const firstThumbnail = thumbnails[0];
    expect(firstThumbnail).toHaveAttribute('aria-pressed', 'true');

    act(() => {
      firstThumbnail.click();
    });

    await waitFor(() => {
      expect(mainImage.getAttribute('src')).toEqual(testImages[0].downloadUrl);
    });

    const thirdThumbnail = thumbnails[2];
    act(() => {
      thirdThumbnail.click();
    });

    await waitFor(() => {
      expect(mainImage.getAttribute('src')).toEqual(testImages[2].downloadUrl);
      expect(thirdThumbnail).toHaveAttribute('aria-pressed', 'true');
      expect(firstThumbnail).toHaveAttribute('aria-pressed', 'false');
    });
  });

  it('displays the selected image in the lightbox using the keyboard', async () => {
    const { findByRole, getByTestId, getAllByTestId } = render(
      <ImageGallery
        images={testImages}
        photoSwipeOptions={{
          getViewportSizeFn: function () {
            return {
              x: 200,
              y: 200,
            };
          },
        }}
      />,
    );

    const mainImage = getByTestId('active-image');
    expect(mainImage).toBeInTheDocument();

    const user = userEvent.setup();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(getAllByTestId('thumbnail')[1]).toHaveFocus();
    await user.keyboard('[Enter]');
    expect(mainImage).toHaveAttribute('src', testImages[1].downloadUrl);
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    await user.keyboard('[Enter]');

    const lightboxDialog = await findByRole('dialog');
    expect(lightboxDialog).toBeInTheDocument();

    const group = await findByRole('group', { hidden: false });
    expect(group).toBeInTheDocument();

    await waitFor(() => {
      const image = group.querySelector('img.pswp__img:not(.pswp__img--placeholder)');
      expect(image).toBeInTheDocument();
      expect(image?.getAttribute('src')).toEqual(mainImage.getAttribute('src'));
    });
  });

  it('switches images in the lightbox after clicking on the next and previous arrows', async () => {
    const { findByRole, getByTestId, getByLabelText, getAllByRole } = render(
      <ImageGallery
        images={testImages}
        photoSwipeOptions={{
          getViewportSizeFn: function () {
            return {
              x: 200,
              y: 200,
            };
          },
        }}
      />,
    );

    const mainImage = getByTestId('active-image');
    expect(mainImage).toBeInTheDocument();

    mainImage.click();

    const lightboxDialog = await findByRole('dialog');
    expect(lightboxDialog).toBeInTheDocument();

    await waitFor(() => {
      const groups = getAllByRole('group', { hidden: false });
      const activeGroup = groups.find((g) => g.getAttribute('aria-hidden') === 'false');
      expect(activeGroup).toBeInTheDocument();

      const image = activeGroup?.querySelector('img.pswp__img:not(.pswp__img--placeholder)');
      expect(image).toBeInTheDocument();
      expect(image?.getAttribute('src')).toEqual(mainImage.getAttribute('src'));
    });

    const nextImageButton = getByLabelText('Next');
    act(() => {
      nextImageButton.click();
    });

    await waitFor(() => {
      const groups = getAllByRole('group', { hidden: false });
      const activeGroup = groups.find((g) => g.getAttribute('aria-hidden') === 'false');
      expect(activeGroup).toBeInTheDocument();

      const image = activeGroup?.querySelector('img.pswp__img:not(.pswp__img--placeholder)');
      expect(image).toBeInTheDocument();
      expect(image?.getAttribute('src')).toEqual(testImages[1].downloadUrl);
    });

    const previousImageButton = getByLabelText('Previous');
    act(() => {
      previousImageButton.click();
    });

    await waitFor(() => {
      const groups = getAllByRole('group', { hidden: false });
      const activeGroup = groups.find((g) => g.getAttribute('aria-hidden') === 'false');
      expect(activeGroup).toBeInTheDocument();

      const image = activeGroup?.querySelector('img.pswp__img:not(.pswp__img--placeholder)');
      expect(image).toBeInTheDocument();
      expect(image?.getAttribute('src')).toEqual(testImages[0].downloadUrl);
    });
  });

  it('hides thumbnail for single image', () => {
    const { getAllByTestId } = render(<ImageGallery images={[testImages[0]]} />);

    expect(() => {
      getAllByTestId('thumbnail');
    }).toThrow();
  });
});

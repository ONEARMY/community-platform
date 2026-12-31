import '@testing-library/jest-dom/vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { useImageLightbox } from './use-image-lightbox';

const images = [
  { src: '/gallery/one.jpg', alt: 'One' },
  { src: '/gallery/two.jpg', alt: 'Two' },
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

function NewsBody() {
  useImageLightbox({ images, photoSwipeOptions });

  return (
    <div>
      <img src={images[0].src} alt={images[0].alt} />
      <img src={images[1].src} alt={images[1].alt} />
    </div>
  );
}

describe('useImageLightbox', () => {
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

  afterEach(destroyPhotoSwipe);

  it('opens the matching image in PhotoSwipe when an image is clicked', async () => {
    const { getByAltText, findByRole } = render(<NewsBody />);

    fireEvent.click(getByAltText('Two'));

    const dialog = await findByRole('dialog');
    expect(dialog).toBeInTheDocument();

    await waitFor(() => {
      const activeGroup = Array.from(dialog.querySelectorAll('[role="group"]')).find(
        (group) => group.getAttribute('aria-hidden') === 'false',
      );
      expect(activeGroup).toBeInTheDocument();
      expect(
        activeGroup?.querySelector('img.pswp__img:not(.pswp__img--placeholder)'),
      ).toHaveAttribute('src', images[1].src);
    });
  });
});

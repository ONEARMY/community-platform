import '@testing-library/jest-dom/vitest';

import { describe, expect, it, vi } from 'vitest';

import { render } from '../test/utils';
import { Modal } from './Modal';

const DEFAULT_MAX_WIDTH = `${window.innerWidth * 0.9}px`;
const DEFAULT_MAX_HEIGHT = `${window.innerHeight * 0.95}px`;

describe('Modal', () => {
  it('limits its width and height to the viewport', () => {
    const { getByRole } = render(
      <Modal isOpen={true} onDismiss={vi.fn()}>
        <div>Content</div>
      </Modal>,
    );

    const dialog = getByRole('dialog');

    expect(dialog).toHaveStyle(`max-width: ${DEFAULT_MAX_WIDTH}`);
    expect(dialog).toHaveStyle(`max-height: ${DEFAULT_MAX_HEIGHT}`);
  });
});

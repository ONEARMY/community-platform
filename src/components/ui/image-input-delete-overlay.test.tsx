import '@testing-library/jest-dom/vitest';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ImageInputDeleteOverlay } from './image-input-delete-overlay';
import { imageInputLabels } from './image-input-labels';

describe('ImageInputDeleteOverlay', () => {
  it('renders the delete icon and button', () => {
    const { getByTestId } = render(<ImageInputDeleteOverlay onClick={vi.fn()} />);

    const button = getByTestId('delete-image');

    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('data-cy', 'delete-image');
    expect(button).toHaveAccessibleName(imageInputLabels.delete);
    expect(button.querySelector('svg')).toBeInTheDocument();
  });

  it('calls onClick when the delete button is pressed', () => {
    const onClick = vi.fn();
    const { getByTestId } = render(<ImageInputDeleteOverlay onClick={onClick} />);

    fireEvent.click(getByTestId('delete-image'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

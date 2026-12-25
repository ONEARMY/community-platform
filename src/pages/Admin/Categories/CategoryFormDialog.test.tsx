import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { categoryService } from 'src/services/categoryService';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoryFormDialog } from './CategoryFormDialog';

const typeError = 'Choose a type for this category.';

vi.mock('react-router', () => ({ useRevalidator: () => ({ revalidate: vi.fn() }) }));
vi.mock('src/common/Toast/useToast', () => ({ useToast: () => ({ promise: vi.fn() }) }));
vi.mock('src/pages/common/ImagePicker/ImagePickerDialog', () => ({ ImagePickerDialog: () => null }));
vi.mock('src/services/categoryService', () => ({
  categoryService: {
    createCategory: vi.fn().mockResolvedValue({}),
    updateCategory: vi.fn().mockResolvedValue({}),
  },
}));

describe('CategoryFormDialog', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks for a type and keeps the dialog open when saving without one', async () => {
    const onOpenChange = vi.fn();
    render(<CategoryFormDialog open category={null} onOpenChange={onOpenChange} />);

    await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Tools');
    expect(screen.queryByText(typeError)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(screen.getByText(typeError)).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Type' })).toHaveAccessibleDescription(typeError);
    expect(categoryService.createCategory).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('removes the error and saves once a type is chosen', async () => {
    render(<CategoryFormDialog open category={null} onOpenChange={vi.fn()} />);

    await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Tools');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    await userEvent.click(screen.getByRole('combobox', { name: 'Type' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Projects' }));

    expect(screen.queryByText(typeError)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(categoryService.createCategory).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Tools', type: 'projects' }),
    );
  });
});

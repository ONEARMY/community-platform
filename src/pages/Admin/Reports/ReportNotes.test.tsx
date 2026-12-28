import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { type ReportNote, ReportNotes } from './ReportNotes';

const note: ReportNote = {
  id: 1,
  createdAt: '2026-12-20T10:30:00Z',
  text: 'Asked for their phone model.',
  author: { username: 'ana', display_name: 'Ana' },
};

const renderNotes = (notes: ReportNote[], onAdd = vi.fn()) => {
  render(
    <MemoryRouter>
      <ReportNotes notes={notes} onAdd={onAdd} />
    </MemoryRouter>,
  );
  return { onAdd, user: userEvent.setup() };
};

const field = () => screen.getByRole('textbox', { name: 'Private notes' });
const addButton = () => screen.getByRole('button', { name: 'Add note' });

describe('ReportNotes', () => {
  it('shows who wrote each note and when', () => {
    renderNotes([note, { ...note, id: 2, text: 'Fixed.', author: null }]);

    const [first, second] = screen.getAllByRole('listitem');
    expect(first).toHaveTextContent('Asked for their phone model.Ana, 20 Dec 2026');
    expect(second).toHaveTextContent('Fixed.Deleted account, 20 Dec 2026');
  });

  it('adds a note and clears the field', async () => {
    const { onAdd, user } = renderNotes([], vi.fn().mockResolvedValue(true));

    expect(addButton()).toBeDisabled();
    await user.type(field(), ' Looking into it ');
    await user.click(addButton());

    expect(onAdd).toHaveBeenCalledWith('Looking into it');
    expect(field()).toHaveValue('');
  });

  it('keeps the text when the note is not saved', async () => {
    const { user } = renderNotes([], vi.fn().mockResolvedValue(false));

    await user.type(field(), 'Looking into it');
    await user.click(addButton());

    expect(field()).toHaveValue('Looking into it');
    expect(addButton()).toBeEnabled();
  });
});

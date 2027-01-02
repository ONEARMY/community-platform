import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Field, Form } from 'react-final-form';
import { describe, expect, it, vi } from 'vitest';
import { TextareaField } from './Textarea.field';
import { TextInputField } from './TextInput.field';

const renderField = (props: Record<string, unknown>) =>
  render(
    <Form onSubmit={vi.fn()}>
      {() => <Field name="title" aria-label="Title" {...props} />}
    </Form>,
  );

describe.each([
  ['TextInputField', TextInputField],
  ['TextareaField', TextareaField],
])('%s', (_, component) => {
  it('applies modifiers when leaving the field', () => {
    renderField({ component, modifiers: { capitalize: true, trim: true } });
    const field = screen.getByLabelText('Title');

    fireEvent.change(field, { target: { value: '  sheet press ' } });
    expect(field).toHaveValue('  sheet press ');

    fireEvent.blur(field);
    expect(field).toHaveValue('Sheet press');
  });

  it('leaves the text alone without modifiers', () => {
    renderField({ component });
    const field = screen.getByLabelText('Title');

    fireEvent.change(field, { target: { value: ' sheet press ' } });
    fireEvent.blur(field);

    expect(field).toHaveValue(' sheet press ');
  });

  it('shows the error after leaving the field', () => {
    renderField({ component, validate: () => 'Add a title' });
    expect(screen.queryByText('Add a title')).not.toBeInTheDocument();

    fireEvent.focus(screen.getByLabelText('Title'));
    fireEvent.blur(screen.getByLabelText('Title'));

    expect(screen.getByText('Add a title')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toBeInvalid();
  });

  it('warns in the character count below the minimum', () => {
    renderField({ component, showCharacterCount: true, minLength: 5, maxLength: 50 });
    expect(screen.getByText('0 / 50')).toHaveClass('text-destructive');

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Press' } });

    expect(screen.getByText('5 / 50')).not.toHaveClass('text-destructive');
  });
});

describe('TextInputField password', () => {
  it('shows and hides the password', () => {
    renderField({ component: TextInputField, type: 'password' });
    const field = screen.getByLabelText('Title');
    expect(field).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(field).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(field).toHaveAttribute('type', 'password');
  });
});

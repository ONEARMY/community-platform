import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Field, Form } from 'react-final-form';
import { describe, expect, it, vi } from 'vitest';
import { ComboboxField } from './Combobox.field';
import { MultiCombobox } from './MultiCombobox';
import { OptionSelect } from './OptionSelect';
import { SelectField } from './Select.field';
import type { SelectOption } from './types';

const options: SelectOption[] = [
  { label: 'Brazil', value: 'BR' },
  { label: 'Kenya', value: 'KE' },
  { label: 'Spain', value: 'ES' },
];

const choose = async (name: string) => userEvent.click(await screen.findByRole('option', { name }));

describe('OptionSelect', () => {
  it('shows the label of the value', () => {
    render(<OptionSelect aria-label="Status" options={options} value="KE" onChange={vi.fn()} />);

    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent('Kenya');
  });

  it('can choose an option with an empty value', async () => {
    const onChange = vi.fn();
    render(
      <OptionSelect
        aria-label="Status"
        options={[{ label: 'All', value: '' }, ...options]}
        value="KE"
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole('combobox', { name: 'Status' }));
    await choose('All');

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(''));
  });
});

describe.each([
  ['SelectField', SelectField],
  ['ComboboxField', ComboboxField],
])('%s', (_, component) => {
  it('saves the value and shows errors', async () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        {({ handleSubmit }) => (
          <form onSubmit={handleSubmit}>
            <Field
              name="country"
              aria-label="Country"
              component={component}
              options={options}
              emptyMessage="No countries found"
              validate={(value?: string) => (value ? undefined : 'Choose a country')}
            />
            <button type="submit">Save</button>
          </form>
        )}
      </Form>,
    );
    const field = screen.getByRole('combobox', { name: 'Country' });

    await userEvent.click(screen.getByText('Save'));
    expect(screen.getByText('Choose a country')).toBeInTheDocument();
    expect(field).toHaveAttribute('aria-invalid', 'true');

    await userEvent.click(field);
    await choose('Spain');
    await waitFor(() => expect(screen.queryByText('Choose a country')).not.toBeInTheDocument());

    await userEvent.click(screen.getByText('Save'));
    expect(onSubmit.mock.calls[0][0]).toEqual({ country: 'ES' });
  });
});

describe('ComboboxField in a form', () => {
  it('chooses the first match with Enter, without sending the form', async () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        {({ handleSubmit }) => (
          <form onSubmit={handleSubmit}>
            <Field
              name="country"
              aria-label="Country"
              component={ComboboxField}
              options={options}
              emptyMessage="No countries found"
            />
            <button type="submit">Save</button>
          </form>
        )}
      </Form>,
    );
    const field = screen.getByRole('combobox', { name: 'Country' });

    await userEvent.type(field, 'ken');
    await screen.findByRole('option', { name: 'Kenya' });
    await userEvent.keyboard('{Enter}');

    await waitFor(() => expect(field).toHaveValue('Kenya'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('MultiCombobox', () => {
  const Countries = ({ initial = [], max }: { initial?: SelectOption[]; max?: number }) => {
    const [value, setValue] = useState(initial);

    return (
      <MultiCombobox
        aria-label="Countries"
        options={options}
        value={value}
        onChange={setValue}
        max={max}
        emptyMessage="No countries found"
      />
    );
  };

  it('adds and removes choices', async () => {
    render(<Countries />);

    await userEvent.click(screen.getByRole('combobox', { name: 'Countries' }));
    await choose('Brazil');
    const remove = await screen.findByLabelText('Remove Brazil');

    await userEvent.click(remove);

    await waitFor(() => expect(screen.queryByLabelText('Remove Brazil')).not.toBeInTheDocument());
  });

  it('filters by what people type', async () => {
    render(<Countries />);
    const field = screen.getByRole('combobox', { name: 'Countries' });

    await userEvent.click(field);
    await userEvent.type(field, 'ken');
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
    expect(screen.getByRole('option', { name: 'Kenya' })).toBeInTheDocument();

    await userEvent.type(field, 'zzz');
    expect(await screen.findByText('No countries found')).toBeInTheDocument();
  });

  it('stops at the maximum, but still lets people take one away', async () => {
    render(<Countries initial={options.slice(0, 2)} max={2} />);

    await userEvent.click(screen.getByRole('combobox', { name: 'Countries' }));

    expect(await screen.findByRole('option', { name: 'Spain' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('option', { name: 'Kenya' })).not.toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('clears every choice', async () => {
    render(<Countries initial={options.slice(0, 2)} />);

    await userEvent.click(screen.getByLabelText('Clear all'));

    await waitFor(() => expect(screen.queryByLabelText('Remove Brazil')).not.toBeInTheDocument());
    expect(screen.queryByLabelText('Remove Kenya')).not.toBeInTheDocument();
  });

  it('chooses the first match with Enter when matches arrive after typing', async () => {
    const onChange = vi.fn();
    const field = (found: typeof options) => (
      <MultiCombobox
        aria-label="People"
        options={found}
        value={[]}
        onChange={onChange}
        onSearch={vi.fn()}
        emptyMessage="No one found"
      />
    );
    const { rerender } = render(field([]));

    await userEvent.type(screen.getByRole('combobox', { name: 'People' }), 'ken');
    rerender(field(options));
    await screen.findByRole('option', { name: 'Kenya' });
    await userEvent.keyboard('{Enter}');

    expect(onChange.mock.calls[0][0]).toEqual([expect.objectContaining({ label: 'Kenya' })]);
  });
});

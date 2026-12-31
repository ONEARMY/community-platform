import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { FactoryImpactMetrics } from 'src/test/factories/impactMetrics';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ImpactSettingsPage, toMetricId } from './ImpactSettingsPage';

const mockSave = vi.hoisted(() => vi.fn());

vi.mock('./useSaveSettings', () => ({
  useSaveSettings: () => ({ save: mockSave, submitting: false }),
}));
vi.mock('src/pages/common/ImagePicker/ImagePickerDialog', () => ({
  ImagePickerDialog: () => null,
}));

describe('ImpactSettingsPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('turns impact on', async () => {
    render(<ImpactSettingsPage showImpact={false} impactMetrics={[]} />, { wrapper: MemoryRouter });

    await userEvent.click(screen.getByRole('switch', { name: 'Show impact on profiles' }));

    expect(mockSave).toHaveBeenCalledWith({ showImpact: true });
  });

  it('adds a metric at the end with an id made from its label', async () => {
    const metrics = FactoryImpactMetrics();
    render(<ImpactSettingsPage showImpact impactMetrics={metrics} />, { wrapper: MemoryRouter });

    await userEvent.click(screen.getByRole('button', { name: 'New metric' }));
    await userEvent.type(screen.getByLabelText('Label'), 'Trees planted');
    await userEvent.type(screen.getByLabelText('Question'), 'How many trees did you plant?');
    await userEvent.type(screen.getByLabelText('Unit (optional)'), 'trees');
    await userEvent.click(screen.getByRole('button', { name: 'Save metric' }));

    expect(mockSave).toHaveBeenCalledWith({
      impactMetrics: [
        ...metrics,
        {
          id: 'trees-planted',
          label: 'Trees planted',
          question: 'How many trees did you plant?',
          unit: 'trees',
          total: 'sum',
        },
      ],
    });
  });

  it('archives a metric without removing it', async () => {
    const [plastic, revenue] = FactoryImpactMetrics();
    render(<ImpactSettingsPage showImpact impactMetrics={[plastic, revenue]} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Archive Revenue' }));

    expect(mockSave).toHaveBeenCalledWith({
      impactMetrics: [plastic, { ...revenue, archived: true }],
    });
    expect(screen.getByText('Archived')).toBeInTheDocument();
  });

  it('moves a metric up', async () => {
    const [plastic, revenue] = FactoryImpactMetrics();
    render(<ImpactSettingsPage showImpact impactMetrics={[plastic, revenue]} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Move Revenue up' }));

    expect(mockSave).toHaveBeenCalledWith({ impactMetrics: [revenue, plastic] });
  });

  it('highlights a metric and shows how its tile number is worked out', async () => {
    const [plastic, revenue] = FactoryImpactMetrics();
    render(<ImpactSettingsPage showImpact impactMetrics={[plastic, revenue]} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Edit Revenue' }));
    expect(screen.queryByLabelText('Number on the tile')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('checkbox', { name: 'Highlight on profiles' }));
    expect(screen.getByLabelText('Number on the tile')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Save metric' }));

    expect(mockSave).toHaveBeenCalledWith({
      impactMetrics: [plastic, { ...revenue, highlight: true }],
    });
  });

  it('does not highlight archived metrics', async () => {
    const [plastic] = FactoryImpactMetrics();
    render(<ImpactSettingsPage showImpact impactMetrics={[{ ...plastic, archived: true }]} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Edit Plastic recycled' }));

    expect(screen.getByRole('checkbox', { name: 'Highlight on profiles' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});

describe('toMetricId', () => {
  it('makes a unique id from the label', () => {
    expect(toMetricId('Plastic recycled!', [])).toBe('plastic-recycled');
    expect(toMetricId('Revenue', FactoryImpactMetrics())).toBe('revenue-2');
  });
});

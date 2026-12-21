import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { FactoryImpactMetrics, WithImpactMetrics } from 'src/test/factories/impactMetrics';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getImpactYears } from './constants';
import { hasVisibleImpact, Impact } from './Impact';

const highlighted = (ids: string[]) =>
  FactoryImpactMetrics().map((metric) => ({ ...metric, highlight: ids.includes(metric.id) }));

const impact = {
  2023: [
    { id: 'plastic', value: 100, isVisible: true },
    { id: 'volunteers', value: 4, isVisible: true },
  ],
  2024: [
    { id: 'plastic', value: 1000, isVisible: true },
    { id: 'revenue', value: 50000, isVisible: false },
  ],
  2025: [
    { id: 'plastic', value: 1200, isVisible: true },
    { id: 'volunteers', value: 6, isVisible: true },
  ],
};

describe('Impact', () => {
  it('shows a tile for each highlighted metric with data', () => {
    render(
      <WithImpactMetrics metrics={highlighted(['plastic', 'volunteers', 'revenue'])}>
        <Impact impact={impact} />
      </WithImpactMetrics>,
    );

    const plastic = screen.getByText('Plastic recycled').closest('[data-cy^=ImpactTile]')!;
    expect(plastic).toHaveTextContent('2,300 kg');
    expect(plastic).toHaveTextContent('since 2023');
    expect(plastic).toHaveTextContent('+20% vs 2024');

    const volunteers = screen.getByText('Volunteers').closest('[data-cy^=ImpactTile]')!;
    expect(volunteers).toHaveTextContent('6 people');
    expect(volunteers).toHaveTextContent('in 2025');

    expect(screen.queryByText('Revenue')).not.toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows the per year table when asked', async () => {
    render(
      <WithImpactMetrics metrics={highlighted(['plastic'])}>
        <Impact impact={impact} />
      </WithImpactMetrics>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Per year' }));

    expect(screen.getByRole('button', { name: 'Hide years' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows.map((row) => row.textContent)).toEqual([
      'YearPlastic recycledVolunteers',
      '20251,200 kg6 people',
      '20241,000 kg-',
      '2023100 kg4 people',
    ]);
  });

  it('shows the table straight away when nothing is highlighted', () => {
    render(
      <WithImpactMetrics metrics={highlighted([])}>
        <Impact impact={impact} />
      </WithImpactMetrics>,
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Per year' })).not.toBeInTheDocument();
  });

  it('reads values stored as text', () => {
    const stored = {
      2022: [{ id: 'plastic', value: '7', isVisible: true }],
      2023: [{ id: 'plastic', value: '2', isVisible: true }],
    } as unknown as typeof impact;

    render(
      <WithImpactMetrics metrics={highlighted(['plastic'])}>
        <Impact impact={stored} />
      </WithImpactMetrics>,
    );

    expect(screen.getByText('Plastic recycled').closest('[data-cy^=ImpactTile]')).toHaveTextContent(
      '9 kg',
    );
  });

  it('invites the owner to add impact data', () => {
    render(
      <MemoryRouter>
        <WithImpactMetrics metrics={highlighted(['plastic'])}>
          <Impact impact={null} canAddImpact />
        </WithImpactMetrics>
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Add impact data' })).toHaveAttribute(
      'href',
      '/settings/impact',
    );
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('hides the add button from visitors', () => {
    render(
      <WithImpactMetrics metrics={highlighted(['plastic'])}>
        <Impact impact={impact} />
      </WithImpactMetrics>,
    );

    expect(screen.queryByRole('button', { name: 'Add impact data' })).not.toBeInTheDocument();
  });

  it('hides archived metrics', () => {
    const metrics = highlighted(['plastic', 'volunteers']).map((metric) =>
      metric.id === 'volunteers' ? { ...metric, archived: true } : metric,
    );

    render(
      <WithImpactMetrics metrics={metrics}>
        <Impact impact={impact} />
      </WithImpactMetrics>,
    );

    expect(screen.getByText('Plastic recycled')).toBeInTheDocument();
    expect(screen.queryByText('Volunteers')).not.toBeInTheDocument();
  });
});

describe('hasVisibleImpact', () => {
  const metrics = FactoryImpactMetrics();

  it('is false when no year has a visible field for a tenant metric', () => {
    expect(hasVisibleImpact(null, metrics)).toBe(false);
    expect(hasVisibleImpact({}, metrics)).toBe(false);
    expect(hasVisibleImpact({ 2022: [{ id: 'machines', value: 8, isVisible: false }] }, metrics)).toBe(false);
    expect(hasVisibleImpact({ 2022: [{ id: 'unknown', value: 8, isVisible: true }] }, metrics)).toBe(false);
  });

  it('is true when a year has a visible field', () => {
    expect(hasVisibleImpact({ 2022: [{ id: 'machines', value: 8, isVisible: true }] }, metrics)).toBe(true);
  });
});

describe('getImpactYears', () => {
  afterEach(() => vi.useRealTimers());

  it('lists the last seven years, newest first', () => {
    vi.useFakeTimers({ now: new Date('2026-12-16') });

    expect(getImpactYears(null)).toEqual([2026, 2025, 2024, 2023, 2022, 2021, 2020]);
  });

  it('includes older years that have data', () => {
    vi.useFakeTimers({ now: new Date('2026-12-16') });

    expect(getImpactYears({ 2018: [] })).toEqual([
      2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018,
    ]);
  });
});

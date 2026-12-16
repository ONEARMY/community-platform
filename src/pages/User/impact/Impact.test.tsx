import { render, screen } from '@testing-library/react';
import { FactoryImpactMetrics, WithImpactMetrics } from 'src/test/factories/impactMetrics';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getImpactYears } from './constants';
import { hasVisibleImpact, Impact } from './Impact';

describe('Impact', () => {
  it('renders only years with visible fields', async () => {
    const impact = {
      2022: [
        { id: 'plastic', value: 23000, isVisible: true },
        { id: 'revenue', value: 54000, isVisible: true },
        { id: 'volunteers', value: 45, isVisible: true },
        { id: 'machines', value: 13, isVisible: false },
      ],
      2021: [{ id: 'machines', value: 8, isVisible: false }],
    };

    render(
      <WithImpactMetrics>
        <Impact impact={impact} />
      </WithImpactMetrics>,
    );

    await screen.findByText('Volunteers: 45 people');
    await screen.findByText('Plastic recycled: 23,000 kg');
    await screen.findByText('Revenue: 54,000 USD');
    expect(screen.queryByText('Machines built: 13 machines')).toBe(null);

    screen.getByText(2022);
    expect(screen.queryByText(2021)).toBe(null);
    expect(screen.queryByText(2023)).toBe(null);
  });

  it('hides archived metrics', async () => {
    const metrics = FactoryImpactMetrics().map((metric) =>
      metric.id === 'revenue' ? { ...metric, archived: true } : metric,
    );
    const impact = {
      2022: [
        { id: 'plastic', value: 23000, isVisible: true },
        { id: 'revenue', value: 54000, isVisible: true },
      ],
    };

    render(
      <WithImpactMetrics metrics={metrics}>
        <Impact impact={impact} />
      </WithImpactMetrics>,
    );

    await screen.findByText('Plastic recycled: 23,000 kg');
    expect(screen.queryByText('Revenue: 54,000 USD')).toBe(null);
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

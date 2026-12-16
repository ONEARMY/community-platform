import { render, screen } from '@testing-library/react';
import { FactoryImpactMetrics } from 'src/test/factories/impactMetrics';
import { describe, expect, it } from 'vitest';

import { ImpactItem } from './ImpactItem';

describe('ImpactItem', () => {
  it('renders visible fields for a year in the tenant metric order', async () => {
    const fields = [
      { id: 'machines', value: 15, isVisible: true },
      { id: 'revenue', value: 54000, isVisible: true },
      { id: 'plastic', value: 30000, isVisible: true },
    ];

    render(<ImpactItem fields={fields} metrics={FactoryImpactMetrics()} year={2022} />);

    const plasticItem = await screen.findByText('Plastic recycled: 30,000 kg');
    const revenueItem = await screen.findByText('Revenue: 54,000 USD');

    expect(plasticItem.compareDocumentPosition(revenueItem)).toBe(4);
  });
});

import { render, screen } from '@testing-library/react';
import type { ImpactMetric } from 'oa-shared';
import { describe, expect, it } from 'vitest';

import { ImpactField } from './ImpactField';

const plastic: ImpactMetric = {
  id: 'plastic',
  label: 'Plastic recycled',
  question: 'How much plastic?',
  unit: 'kg',
  total: 'sum',
  iconUrl: 'https://example.com/plastic.svg',
};

describe('ImpactField', () => {
  it('renders the label, value, unit and icon', () => {
    const { container } = render(
      <ImpactField field={{ id: 'plastic', value: 23000, isVisible: true }} metric={plastic} />,
    );

    screen.getByText('Plastic recycled: 23,000 kg');
    expect(container.querySelector('img')?.getAttribute('src')).toBe(plastic.iconUrl);
  });

  it('renders nothing when field is not set to be visible', () => {
    const { container } = render(
      <ImpactField field={{ id: 'plastic', value: 3, isVisible: false }} metric={plastic} />,
    );

    expect(container.innerHTML).toBe('');
  });
});

import { FactoryImpactMetrics } from 'src/test/factories/impactMetrics';
import { describe, expect, it } from 'vitest';

import { sortImpactYearDisplayFields, transformImpactData, transformImpactInputs } from './utils';

describe('transformImpactData', () => {
  it('returns data structured as field inputs', () => {
    const fields = [{ id: 'revenue', value: 75000, isVisible: false }];

    expect(transformImpactData(fields)).toEqual({ revenue: { value: 75000, isVisible: false } });
  });
});

describe('transformImpactInputs', () => {
  it('returns data structured as impact data, keeping metrics without an input', () => {
    const inputs = {
      machines: { value: 20, isVisible: true },
      archived: { value: 3, isVisible: false },
      volunteers: { value: 0, isVisible: true },
    };

    expect(transformImpactInputs(inputs)).toEqual([
      { id: 'machines', value: 20, isVisible: true },
      { id: 'archived', value: 3, isVisible: false },
    ]);
  });
});

describe('sortImpactYearDisplayFields', () => {
  it('sorts impact data in the tenant metric order and skips unknown metrics', () => {
    const fields = [
      { id: 'machines', value: 15, isVisible: true },
      { id: 'unknown', value: 1, isVisible: true },
      { id: 'revenue', value: 2000, isVisible: true },
      { id: 'plastic', value: 30000, isVisible: true },
    ];

    expect(sortImpactYearDisplayFields(fields, FactoryImpactMetrics())).toEqual([
      { id: 'plastic', value: 30000, isVisible: true },
      { id: 'revenue', value: 2000, isVisible: true },
      { id: 'machines', value: 15, isVisible: true },
    ]);
  });
});

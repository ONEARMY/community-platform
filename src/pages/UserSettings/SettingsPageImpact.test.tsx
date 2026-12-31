import { buttons } from 'src/pages/UserSettings/labels';
import '@testing-library/jest-dom/vitest';

import { act, type RenderResult, waitFor } from '@testing-library/react';
import { WithImpactMetrics } from 'src/test/factories/impactMetrics';
import { FactoryUser } from 'src/test/factories/User';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FormProvider } from './__mocks__/FormProvider';
import { SettingsPageImpact } from './SettingsPageImpact';

import type { ProfileType } from 'oa-shared';

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({
    profile: FactoryUser({
      type: {
        id: 1,
        displayName: 'space',
        name: 'space',
        isSpace: true,
      } as ProfileType,
      impact: {
        2023: [
          {
            id: 'plastic',
            value: 43000,
            isVisible: true,
          },
          {
            id: 'volunteers',
            value: 45,
            isVisible: false,
          },
        ],
      },
    }),
  }),
  ProfileStoreProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe('SettingsPageImpact', () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-16'), toFake: ['Date'] }));
  afterEach(() => vi.useRealTimers());

  it('renders existing and missing impact', async () => {
    // Act
    let wrapper!: RenderResult;
    act(() => {
      wrapper = FormProvider(
        <WithImpactMetrics>
          <SettingsPageImpact />
        </WithImpactMetrics>,
      );
    });

    await waitFor(() => {
      expect(wrapper.getAllByText('Plastic recycled: 43,000 kg')).toHaveLength(1);
      expect(wrapper.getAllByText('Volunteers: 45 people')).toHaveLength(1);

      expect(wrapper.getAllByText(buttons.impact.edit, { exact: false })).toHaveLength(7);
      expect(wrapper.getAllByText('Do you have impact data for this year?')).toHaveLength(6);
    });
  });
});

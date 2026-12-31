import '@testing-library/jest-dom/vitest';

import { act, fireEvent, render, type RenderResult, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { theme } from 'oa-themes';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { FactoryLibraryItem } from 'src/test/factories/Library';
import { FactoryRemake } from 'src/test/factories/Remake';
import { FactoryUser } from 'src/test/factories/User';
import { ThemeProvider } from '@theme-ui/core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SessionContext } from 'src/pages/common/SessionContext';

import { RemakesSection } from './RemakesSection';

import type { JwtPayload } from '@supabase/supabase-js';
import type { Project, Remake } from 'oa-shared';

const mockUseProfileStore = vi.hoisted(() => vi.fn());
const mockGetRemakes = vi.hoisted(() => vi.fn());
const mockNavigate = vi.hoisted(() => vi.fn());

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: mockUseProfileStore,
}));

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();

  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('src/services/remakeService', () => ({
  remakeService: {
    getRemakes: mockGetRemakes,
    createRemake: vi.fn(),
    updateRemake: vi.fn(),
    deleteRemake: vi.fn(),
  },
}));

vi.mock('./RemakeFormModal', () => ({
  RemakeFormModal: ({ onCreated }: { onCreated: (remake: Remake) => void }) => (
    <button
      type="button"
      data-cy="stub-remake-created"
      onClick={() => onCreated(FactoryRemake({ description: 'Freshly created remake' }))}
    >
      created
    </button>
  ),
}));

const project = FactoryLibraryItem() as Project;

const getWrapper = (
  onRemakeCountChange?: (count: number) => void,
  claims: JwtPayload | null = { sub: 'auth-id' } as JwtPayload,
) =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <SessionContext.Provider value={claims}>
          <RemakesSection project={project} onRemakeCountChange={onRemakeCountChange} />
        </SessionContext.Provider>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe('RemakesSection', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the empty state when there are no remakes', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockResolvedValue([]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.getByText('Remakes')).toBeInTheDocument();
      expect(wrapper.getByText('Made this? Share it with us.')).toBeInTheDocument();
      expect(wrapper.getByText("We'd love to see your version and learn from it.")).toBeInTheDocument();
      expect(wrapper.getByText('Upload your remake')).toBeInTheDocument();
      expect(wrapper.container.querySelector('[data-cy=remakes-fetch-error]')).not.toBeInTheDocument();
    });
  });

  it('shows an error instead of the empty state when the fetch fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockRejectedValue(new Error('Network error'));

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-fetch-error]')).toBeInTheDocument();
      expect(wrapper.getByText('Error loading remakes. Please try again later.')).toBeInTheDocument();
      expect(wrapper.container.querySelector('[data-cy=remakes-empty-state]')).not.toBeInTheDocument();
    });

    consoleSpy.mockRestore();
  });

  it('shows an error instead of the empty state when the server returns an error status', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockRejectedValue(new Error('Failed to fetch remakes'));

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-fetch-error]')).toBeInTheDocument();
      expect(wrapper.container.querySelector('[data-cy=remakes-empty-state]')).not.toBeInTheDocument();
    });

    consoleSpy.mockRestore();
  });

  it('refetches when the retry button is clicked after a failed load', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockRejectedValueOnce(new Error('Network error'));
    mockGetRemakes.mockResolvedValueOnce([FactoryRemake()]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-retry]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=remakes-retry]')!);

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remake-card]')).toBeInTheDocument();
      expect(wrapper.container.querySelector('[data-cy=remakes-fetch-error]')).not.toBeInTheDocument();
    });
    expect(mockGetRemakes).toHaveBeenCalledTimes(2);

    consoleSpy.mockRestore();
  });

  it('refetches the list when a remake is created while the list failed to load', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockRejectedValueOnce(new Error('Network error'));
    mockGetRemakes.mockResolvedValueOnce([FactoryRemake(), FactoryRemake()]);
    const onRemakeCountChange = vi.fn();

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper(onRemakeCountChange);
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-fetch-error]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=upload-remake]')!);
    await userEvent.click(wrapper.container.querySelector('[data-cy=stub-remake-created]')!);

    await waitFor(() => {
      expect(wrapper.container.querySelectorAll('[data-cy=remake-card]')).toHaveLength(2);
      expect(wrapper.container.querySelector('[data-cy=remakes-fetch-error]')).not.toBeInTheDocument();
    });
    expect(mockGetRemakes).toHaveBeenCalledTimes(2);
    expect(onRemakeCountChange).toHaveBeenLastCalledWith(2);

    consoleSpy.mockRestore();
  });

  it('prepends the created remake without refetching once the list has loaded', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockResolvedValue([]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-empty-state]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=upload-remake]')!);
    await userEvent.click(wrapper.container.querySelector('[data-cy=stub-remake-created]')!);

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remake-card]')).toBeInTheDocument();
      expect(wrapper.container.querySelector('[data-cy=remakes-empty-state]')).not.toBeInTheDocument();
    });
    expect(mockGetRemakes).toHaveBeenCalledTimes(1);
  });

  it('shows neither the empty state nor cards while the remakes are still loading', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    let resolveRemakes!: (remakes: Remake[]) => void;
    mockGetRemakes.mockReturnValue(
      new Promise<Remake[]>((resolve) => {
        resolveRemakes = resolve;
      }),
    );

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    expect(wrapper.container.querySelector('[data-cy=remakes-empty-state]')).not.toBeInTheDocument();
    expect(wrapper.container.querySelector('[data-cy=remake-card]')).not.toBeInTheDocument();

    await act(async () => {
      resolveRemakes([FactoryRemake()]);
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remake-card]')).toBeInTheDocument();
    });
  });

  it('renders a card per remake and the count', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    const remakes: Remake[] = [FactoryRemake(), FactoryRemake(), FactoryRemake()];
    mockGetRemakes.mockResolvedValue(remakes);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.getByText('3 remakes')).toBeInTheDocument();
      expect(wrapper.container.querySelectorAll('[data-cy=remake-card]')).toHaveLength(3);
    });
  });

  it('shows the ghost card only when there is exactly one remake', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockResolvedValue([FactoryRemake()]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.getByText('1 remake')).toBeInTheDocument();
      expect(wrapper.container.querySelector('[data-cy=remake-ghost-card]')).toBeInTheDocument();
      expect(wrapper.getByText('Share your remake')).toBeInTheDocument();
    });
  });

  it('opens the add form when the ghost card is clicked', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockResolvedValue([FactoryRemake()]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remake-ghost-card]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=remake-ghost-card]')!);

    expect(wrapper.container.querySelector('[data-cy=stub-remake-created]')).toBeInTheDocument();
  });

  it('paginates when there are more than 12 remakes', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    const remakes = Array.from({ length: 13 }, () => FactoryRemake());
    mockGetRemakes.mockResolvedValue(remakes);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelectorAll('[data-cy=remake-card]')).toHaveLength(12);
      expect(wrapper.container.querySelector('[data-cy=pagination]')).toBeInTheDocument();
      expect(wrapper.getByLabelText('Go to page 2')).toBeInTheDocument();
    });

    fireEvent.click(wrapper.getByLabelText('Go to next page'));

    await waitFor(() => {
      expect(wrapper.container.querySelectorAll('[data-cy=remake-card]')).toHaveLength(1);
    });
  });

  it('does not paginate with 12 or fewer remakes', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockResolvedValue(Array.from({ length: 12 }, () => FactoryRemake()));

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelectorAll('[data-cy=remake-card]')).toHaveLength(12);
      expect(wrapper.container.querySelector('[data-cy=pagination]')).not.toBeInTheDocument();
    });
  });

  it('reports the loaded count once the remakes have been fetched', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockResolvedValue([FactoryRemake(), FactoryRemake(), FactoryRemake()]);
    const onRemakeCountChange = vi.fn();

    act(() => {
      getWrapper(onRemakeCountChange);
    });

    await waitFor(() => {
      expect(onRemakeCountChange).toHaveBeenCalledWith(3);
    });
  });

  it('does not report a count while the remakes are still loading', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    let resolveRemakes!: (remakes: Remake[]) => void;
    mockGetRemakes.mockReturnValue(
      new Promise<Remake[]>((resolve) => {
        resolveRemakes = resolve;
      }),
    );
    const onRemakeCountChange = vi.fn();

    act(() => {
      getWrapper(onRemakeCountChange);
    });

    expect(onRemakeCountChange).not.toHaveBeenCalled();

    await act(async () => {
      resolveRemakes([FactoryRemake()]);
    });

    await waitFor(() => {
      expect(onRemakeCountChange).toHaveBeenCalledWith(1);
    });
  });

  it('does not report a count when the fetch fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockRejectedValue(new Error('Network error'));
    const onRemakeCountChange = vi.fn();

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper(onRemakeCountChange);
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-fetch-error]')).toBeInTheDocument();
    });

    expect(onRemakeCountChange).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('reports the count to a stateful parent without updating it during render', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    mockGetRemakes.mockResolvedValue([FactoryRemake()]);

    const StatefulParent = () => {
      const [count, setCount] = useState<number | null>(null);

      return (
        <ThemeProvider theme={theme}>
          <MemoryRouter>
            <SessionContext.Provider value={{ sub: 'auth-id' } as JwtPayload}>
              <span data-testid="parent-count">{count}</span>
              <RemakesSection project={project} onRemakeCountChange={setCount} />
            </SessionContext.Provider>
          </MemoryRouter>
        </ThemeProvider>
      );
    };

    let wrapper!: RenderResult;
    act(() => {
      wrapper = render(<StatefulParent />);
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remake-ghost-card]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=remake-ghost-card]')!);
    await userEvent.click(wrapper.container.querySelector('[data-cy=stub-remake-created]')!);

    await waitFor(() => {
      expect(wrapper.getByTestId('parent-count').textContent).toBe('2');
    });

    const renderPhaseWarnings = consoleSpy.mock.calls.filter((call) =>
      String(call[0]).includes('Cannot update a component'),
    );
    expect(renderPhaseWarnings).toHaveLength(0);

    consoleSpy.mockRestore();
  });

  it('opens the add form for a signed in user whose profile has not loaded yet', async () => {
    mockUseProfileStore.mockReturnValue({ profile: undefined });
    mockGetRemakes.mockResolvedValue([]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-empty-state]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=upload-remake]')!);

    expect(wrapper.container.querySelector('[data-cy=stub-remake-created]')).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('sends signed out users to sign in when uploading', async () => {
    mockUseProfileStore.mockReturnValue({ profile: undefined });
    mockGetRemakes.mockResolvedValue([]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper(undefined, null);
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remakes-empty-state]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=upload-remake]')!);

    expect(mockNavigate).toHaveBeenCalledWith(expect.stringContaining('/sign-in?returnUrl='));
    expect(wrapper.container.querySelector('[data-cy=stub-remake-created]')).not.toBeInTheDocument();
  });

  it('opens the view modal when a card is clicked', async () => {
    mockUseProfileStore.mockReturnValue({ profile: FactoryUser() });
    const remake = FactoryRemake({ description: 'My remake description' });
    mockGetRemakes.mockResolvedValue([remake]);

    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper();
    });

    await waitFor(() => {
      expect(wrapper.container.querySelector('[data-cy=remake-card]')).toBeInTheDocument();
    });

    await userEvent.click(wrapper.container.querySelector('[data-cy=remake-card]')!);

    await waitFor(() => {
      expect(wrapper.baseElement.querySelector('[data-cy=remake-view-modal]')).toBeInTheDocument();
      expect(wrapper.getByText('My remake description')).toBeInTheDocument();
    });
  });
});

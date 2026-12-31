import '@testing-library/jest-dom/vitest';
import { createMemoryRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router';
import { faker } from '@faker-js/faker';
import { act, render, type RenderResult, waitFor, within } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { ProfileStoreProvider } from 'src/stores/Profile/profile.store';
import { FactoryResearchItem, FactoryResearchItemUpdate } from 'src/test/factories/ResearchItem';
import { FactoryUser } from 'src/test/factories/User';
import { theme } from 'oa-themes';
import { describe, expect, it, vi } from 'vitest';
import { ResearchArticlePage } from './ResearchArticlePage';
import type { Author, ResearchItem } from 'oa-shared';


const mockUser = FactoryUser({ country: 'AF' });

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: vi.fn(() => ({
    profile: mockUser,
  })),
  ProfileStoreProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('src/stores/Subscription/subscription.store', () => ({
  useSubscriptionStore: vi.fn(() => ({
    isSubscribed: vi.fn(() => false),
    isLoading: vi.fn(() => false),
    checkAndCacheSubscription: vi.fn(),
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
    toggleSubscription: vi.fn(),
  })),
  SubscriptionStoreProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('src/stores/UsefulVote/usefulVote.store', () => ({
  useUsefulVoteStore: vi.fn(() => ({
    getVoteState: vi.fn(() => ({ hasVoted: false, usefulCount: 0, isLoading: false })),
    hasVoted: vi.fn(() => false),
    getUsefulCount: vi.fn(() => 0),
    isLoading: vi.fn(() => false),
    initializeVote: vi.fn(),
    toggleVote: vi.fn(),
    clearCache: vi.fn(),
  })),
  UsefulVoteStoreProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('src/stores/Research/research.store');

describe('Research Article', () => {
  it('does not display contributors when undefined', async () => {
    // Act
    let wrapper!: RenderResult;
    await act(async () => {
      wrapper = getWrapper(
        FactoryResearchItem({
          collaborators: [],
        }),
      );
    });

    // Assert
    expect(() => {
      wrapper.getAllByTestId('ArticleCallToAction: collaborators');
    }).toThrow();
  });

  it('displays collaborators', async () => {
    // Act
    let wrapper!: RenderResult;
    act(() => {
      wrapper = getWrapper(
        FactoryResearchItem({
          collaborators: [
            { username: 'example-username', country: 'nl' } as Author,
            { username: 'another-example-username', country: 'nl' } as Author,
          ],
        }),
      );
    });

    // Assert
    await waitFor(() => {
      expect(wrapper.getAllByText('2 contributors')).toHaveLength(1);
      expect(wrapper.getAllByText('example-username')).toHaveLength(1);
      expect(wrapper.getAllByText('another-example-username')).toHaveLength(1);
    });
  });

  describe('Research Update', () => {
    it('displays contributors', async () => {
      // wait for Promise to resolve and state to update
      let wrapper!: RenderResult;
      act(() => {
        wrapper = getWrapper(
          FactoryResearchItem({
            collaborators: [
              { username: 'example-username' } as Author,
              { username: 'another-example-username' } as Author,
              { username: 'third-example-username' } as Author,
            ],
            updates: [
              FactoryResearchItemUpdate({
                title: 'Research Update #1',
                isDraft: false,
                deleted: false,
                author: { username: 'another-example-username' } as Author,
              }),
              FactoryResearchItemUpdate({
                title: 'Research Update #3',
                isDraft: false,
                deleted: false,
              }),
            ],
            author: { username: 'example-username' } as Author,
          }),
        );
      });

      // Assert
      await waitFor(
        () => {
          expect(wrapper.getAllByText('3 contributors')).toHaveLength(1);
          expect(wrapper.getAllByText('example-username')).toHaveLength(3);
          expect(wrapper.getAllByText('another-example-username')).toHaveLength(2);
          expect(wrapper.getAllByText('third-example-username')).toHaveLength(1);
          expect(wrapper.queryByText('fourth-example-username')).toBeNull();
          expect(wrapper.getAllByTestId('collaborator/creator')).toHaveLength(1);
        },
        {
          timeout: 10000,
        },
      );
    });

    it('does show both created and edit timestamp, when different', async () => {
      const createdAt = faker.date.past({ years: 2 });
      const modifiedAt = faker.date.between({ from: createdAt, to: new Date() });
      const update = FactoryResearchItemUpdate({
        createdAt,
        isDraft: false,
        modifiedAt,
        publishedAt: createdAt,
        title: 'A title',
        description: 'A description',
        deleted: false,
      });

      // Act
      const wrapper = getWrapper(
        FactoryResearchItem({
          updates: [update],
        }),
      );
      // Assert
      await waitFor(() => {
        expect(() => wrapper.getAllByText((content) => content.includes('Created'))).not.toThrow();
        expect(() => wrapper.getAllByText((content) => content.includes('edit'))).not.toThrow();
      });
    });
  });

  describe('Breadcrumbs', () => {
    it('displays breadcrumbs with category', async () => {
      // Act
      let wrapper!: RenderResult;
      act(() => {
        wrapper = getWrapper(
          FactoryResearchItem({
            title: 'Innovative Study',
            category: {
              name: 'Science',
              id: faker.number.int(),
              createdAt: faker.date.past(),
              modifiedAt: null,
              type: 'research',
              description: 'A category for moulds',
             imageUrl: '',
            },
          }),
        );
      });

      // Assert: Check the breadcrumb items and chevrons
      await waitFor(() => {
        const breadcrumbItems = wrapper.getAllByTestId('breadcrumbsItem');
        expect(breadcrumbItems).toHaveLength(3);
        expect(breadcrumbItems[0]).toHaveTextContent('Research');
        expect(breadcrumbItems[1]).toHaveTextContent('Science');
        expect(breadcrumbItems[2]).toHaveTextContent('Innovative Study');

        // Assert: Check that the first two breadcrumb items contain links
        const firstLink = within(breadcrumbItems[0]).getByRole('link');
        const secondLink = within(breadcrumbItems[1]).getByRole('link');
        expect(firstLink).toBeInTheDocument();
        expect(secondLink).toBeInTheDocument();

        // Assert: Check for the correct number of chevrons
        const chevrons = wrapper.getAllByTestId('breadcrumbsChevron');
        expect(chevrons).toHaveLength(2);
      });
    });

    it('displays breadcrumbs without category', async () => {
      // Act
      let wrapper!: RenderResult;
      act(() => {
        wrapper = getWrapper(
          FactoryResearchItem({
            title: 'Innovative Study',
            category: undefined, // No category provided
            updates: [],
          }),
        );
      });

      // Assert: Check the breadcrumb items and chevrons
      await waitFor(() => {
        const breadcrumbItems = wrapper.getAllByTestId('breadcrumbsItem');
        expect(breadcrumbItems).toHaveLength(2);
        expect(breadcrumbItems[0]).toHaveTextContent('Research');
        expect(breadcrumbItems[1]).toHaveTextContent('Innovative Study');

        // Assert: Check that the first breadcrumb item contains a link
        const firstLink = within(breadcrumbItems[0]).getByRole('link');
        expect(firstLink).toBeInTheDocument();

        // Assert: Check for the correct number of chevrons
        const chevrons = wrapper.getAllByTestId('breadcrumbsChevron');
        expect(chevrons).toHaveLength(1);
      });
    });
  });
});

const getWrapper = (research: ResearchItem) => {
  const router = createMemoryRouter(
    createRoutesFromElements(<Route path="/research/:slug" key={1} element={<ResearchArticlePage research={research} />} />),
    {
      initialEntries: ['/research/article'],
    },
  );

  return render(
    <ProfileStoreProvider>
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </ProfileStoreProvider>,
  );
};

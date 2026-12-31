import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination } from './pagination';

const getPageHref = (page: number) => `?page=${page}`;

const meta: Meta<typeof Pagination> = {
  title: 'Navigation/Pagination',
  component: Pagination,
  parameters: {
    docs: {
      description: {
        component:
          'Numbered page navigation with gaps (1 … 4 5 6 … 12). Use it under any paged list or table. Pass `getPageHref` to render plain links that keep the page in the URL, as the public lists and admin tables do. Pass `onPageChange` when the page lives in local state, as in the remakes section. It renders nothing when there is only one page. Below the `sm` breakpoint it shows one slot fewer (six instead of seven) and narrows the controls, so the next arrow stays on the same line on small phones.',
      },
    },
  },
  args: {
    page: 1,
    totalPages: 12,
    getPageHref,
  },
};
export default meta;

type Story = StoryObj<typeof Pagination>;

export const FirstPage: Story = {};

export const MiddlePage: Story = {
  args: { page: 6 },
};

export const LastPage: Story = {
  args: { page: 12 },
};

export const FewPages: Story = {
  args: { page: 2, totalPages: 4 },
};

export const OnePageRendersNothing: Story = {
  args: { page: 1, totalPages: 1 },
};

export const Mobile: Story = {
  args: { page: 6 },
  globals: { viewport: { value: 'mobile' } },
};

export const MobileNarrow: Story = {
  args: { page: 50, totalPages: 120 },
  globals: { viewport: { value: 'mobile' } },
};

export const WithCallback: Story = {
  render: (args) => {
    const [page, setPage] = useState(5);
    return <Pagination page={page} totalPages={args.totalPages} onPageChange={setPage} />;
  },
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SearchField, type SearchFieldProps } from './search-field';

function Search({ value: initialValue, ...props }: SearchFieldProps) {
  const [value, setValue] = useState(initialValue);

  return (
    <div className="w-72">
      <SearchField {...props} value={value} onChange={setValue} onClear={() => setValue('')} />
    </div>
  );
}

const meta = {
  title: 'Forms/SearchField',
  component: SearchField,
  args: {
    value: '',
    placeholder: 'Search the library',
    onChange: () => {},
    onClear: () => {},
    onSearch: () => {},
  },
  parameters: {
    docs: {
      description: {
        component:
          'Searches a list of content, such as the library, research and questions. It has a button to search and one to clear the text. Pass `onBack` when the field opens over other controls on mobile. For a plain search box in admin, use Input with `type="search"`.',
      },
    },
  },
  render: (args) => <Search {...args} />,
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = { args: { value: 'sheet press' } };

export const LongValue: Story = {
  args: { value: 'How do I build a sheet press from a bottle jack and old steel?' },
};

export const Mobile: Story = {
  args: { value: 'sheet press', onBack: () => {} },
  globals: { viewport: { value: 'mobile' } },
};

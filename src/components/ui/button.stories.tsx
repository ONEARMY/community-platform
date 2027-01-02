import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import ChevronLeft from './icons/chevron-left.svg?react';
import ChevronRight from './icons/chevron-right.svg?react';
import Close from './icons/close.svg?react';
import Search from './icons/search.svg?react';
import Sliders from './icons/sliders.svg?react';

const meta: Meta<typeof Button> = {
  title: 'Primitives/Button',
  component: Button,
  parameters: { docs: { description: { component: 'Use Button for actions. Use the filter variant for mobile content filters. Use the overlay variant for icon buttons on a dimmed backdrop, such as the remake viewer. Use the inverse variant for the main action on a brand-coloured background, and the xl size in a page hero.' } } },
  args: {
    children: 'Button',
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: { variant: 'default' },
};

export const Secondary: Story = {
  args: { variant: 'secondary' },
};

export const Outline: Story = {
  args: { variant: 'outline' },
};

export const Inverse: Story = {
  args: { variant: 'inverse' },
};

export const Filter: Story = {
  args: { variant: 'filter', size: 'icon', 'aria-label': 'Filter', children: <Sliders /> },
};

export const MobileFilter: Story = {
  ...Filter,
  globals: { viewport: { value: 'mobile' } },
};

export const Soft: Story = {
  args: { variant: 'soft' },
};

export const Ghost: Story = {
  args: { variant: 'ghost' },
};

export const Destructive: Story = {
  args: { variant: 'destructive' },
};

export const Overlay: Story = {
  args: {
    variant: 'overlay',
    size: 'icon-lg',
    'aria-label': 'Close',
    children: <Close />,
  },
  decorators: [
    (Story) => (
      <div className="inline-flex bg-black/80 p-4">
        <Story />
      </div>
    ),
  ],
};

export const Link: Story = {
  args: { variant: 'link' },
};

export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Button {...args} variant="default">
        Default
      </Button>
      <Button {...args} variant="secondary">
        Secondary
      </Button>
      <Button {...args} variant="outline">
        Outline
      </Button>
      <Button {...args} variant="inverse">
        Inverse
      </Button>
      <Button {...args} variant="filter" size="icon" aria-label="Filter">
        <Sliders />
      </Button>
      <Button {...args} variant="soft">
        Soft
      </Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="destructive">
        Destructive
      </Button>
      <div className="inline-flex bg-black/80">
        <Button {...args} variant="overlay">
          Overlay
        </Button>
      </div>
      <Button {...args} variant="link">
        Link
      </Button>
    </div>
  ),
};

const variants = ['default', 'secondary', 'outline', 'inverse', 'filter', 'soft', 'ghost', 'destructive', 'link'] as const;

const sizes = ['xs', 'sm', 'default', 'lg', 'xl'] as const;

const iconSizes = ['icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const;

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      {sizes.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const IconSizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      {iconSizes.map((size) => (
        <Button key={size} {...args} size={size} aria-label={`Search (${size})`}>
          <Search />
        </Button>
      ))}
    </div>
  ),
};

export const WithIcon: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <Button {...args}>
        <ChevronLeft data-icon="inline-start" />
        Back
      </Button>
      <Button {...args}>
        Next
        <ChevronRight data-icon="inline-end" />
      </Button>
      <Button {...args} variant="outline" size="sm">
        <Search data-icon="inline-start" />
        Search
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {variants.map(
        (variant) => (
          <Button key={variant} {...args} variant={variant} disabled>
            {variant}
          </Button>
        ),
      )}
    </div>
  ),
};

export const LongLabel: Story = {
  args: { children: 'Download the full set of build instructions and drawings' },
};

export const VariantsBySize: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 12 }}>
      {sizes.map((size) => (
        <div key={size} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {variants.map(
            (variant) => (
              <Button key={variant} {...args} variant={variant} size={size}>
                {variant} {size}
              </Button>
            ),
          )}
        </div>
      ))}
    </div>
  ),
};

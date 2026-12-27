import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet';

const meta: Meta<typeof Sheet> = {
  title: 'Overlays/Sheet',
  component: Sheet,
  parameters: {
    docs: {
      description: {
        component:
          'Use Sheet for a panel that slides in from the edge of the screen: menus, filters or secondary content that sits alongside the page, especially on mobile. For a focused task in the middle of the screen, use Dialog. To confirm an action, use ConfirmModal.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Sheet>;

function SheetDemo(side: 'top' | 'right' | 'bottom' | 'left') {
  return (
    <Sheet>
      <SheetTrigger>Open from {side}</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Edit category</SheetTitle>
          <SheetDescription>Make changes to this category, then save.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <Button type="button">Save</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export const Right: Story = {
  render: () => SheetDemo('right'),
};

export const Left: Story = {
  render: () => SheetDemo('left'),
};

export const Top: Story = {
  render: () => SheetDemo('top'),
};

export const Bottom: Story = {
  render: () => SheetDemo('bottom'),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-3">
      {(['none', 'default'] as const).map((padding) => (
        <Sheet key={padding}>
          <SheetTrigger render={<Button variant="outline" />}>Padding: {padding}</SheetTrigger>
          <SheetContent padding={padding}>
            <SheetHeader>
              <SheetTitle>Padding: {padding}</SheetTitle>
              <SheetDescription>Make changes to this category, then save.</SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <Button type="button">Save</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  ),
};

export const Large: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Open the large size</SheetTrigger>
      <SheetContent size="lg">
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            For a panel with a form or tabs. It fills the screen on mobile.
          </SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <Button type="button">Save</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

export const Mobile: Story = {
  ...Right,
  globals: { viewport: { value: 'mobile' } },
};

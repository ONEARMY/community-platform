import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';

const meta: Meta<typeof Dialog> = {
  title: 'Overlays/Dialog',
  component: Dialog,
  parameters: {
    docs: {
      description: {
        component:
          'Use Dialog for a focused task that needs its own content, such as a form to create or edit something, while keeping the page behind it. The user can dismiss it freely. If you only need a yes/no answer before an action, use ConfirmModal. For navigation or long side content, especially on mobile, use Sheet.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Dialog>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit category</DialogTitle>
          <DialogDescription>Make changes to this category, then save.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Soft: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Send message</DialogTrigger>
      <DialogContent variant="soft">
        <DialogHeader>
          <DialogTitle>Send a message to Jane</DialogTitle>
          <DialogDescription>Your message will be sent to their email</DialogDescription>
        </DialogHeader>
        <Button type="button" size="sm" className="self-start">
          Send message
        </Button>
      </DialogContent>
    </Dialog>
  ),
};

export const LargeText: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Open message</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle size="lg">Thanks for sharing</DialogTitle>
          <DialogDescription size="lg">
            Use the large size for a short message with one main action.
          </DialogDescription>
        </DialogHeader>
        <Button type="button" size="lg">
          View your project
        </Button>
      </DialogContent>
    </Dialog>
  ),
};

export const ConfirmDelete: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" />}>Delete category</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete category</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "Bottles"? This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline">
            Cancel
          </Button>
          <Button type="button" variant="destructive">
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Strong: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Open strong dialog</DialogTrigger>
      <DialogContent variant="strong">
        <DialogHeader variant="strong">
          <DialogTitle>Edit category</DialogTitle>
          <DialogDescription>Make changes to this category, then save.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-3">
      {(['default', 'strong'] as const).map((variant) => (
        <Dialog key={variant}>
          <DialogTrigger render={<Button variant="outline" />}>Open {variant}</DialogTrigger>
          <DialogContent variant={variant}>
            <DialogHeader variant={variant}>
              <DialogTitle>The {variant} dialog</DialogTitle>
              <DialogDescription>Make changes to this category, then save.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button">Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  ),
};

export const Mobile: Story = {
  ...Default,
  globals: { viewport: { value: 'mobile' } },
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../button';
import { ConfirmModal } from '../confirm-modal';

type DestructiveConfirmationProps = {
  defaultOpen?: boolean;
};

function DestructiveConfirmation({ defaultOpen = false }: DestructiveConfirmationProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <>
      <Button type="button" variant="destructive" onClick={() => setIsOpen(true)}>
        Delete
      </Button>
      <ConfirmModal
        isOpen={isOpen}
        message="Delete this project? This can't be undone."
        confirmButtonText="Delete"
        confirmVariant="destructive"
        handleCancel={() => setIsOpen(false)}
        handleConfirm={() => setIsOpen(false)}
      />
    </>
  );
}

const meta = {
  title: 'Patterns/DestructiveConfirmation',
  component: DestructiveConfirmation,
  parameters: {
    docs: {
      description: {
        component:
          'A destructive button that asks for confirmation before anything is deleted. Mirrors `DeleteProjectButton` on a project page (`/library/:slug`); research, comments and banning a user work the same way. The live Delete button is still the `oa-components` Button.',
      },
    },
  },
} satisfies Meta<typeof DestructiveConfirmation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  args: { defaultOpen: true },
  parameters: { docs: { story: { inline: false, height: '320px' } } },
};

export const Mobile: Story = {
  args: { defaultOpen: true },
  globals: { viewport: { value: 'mobile' } },
};

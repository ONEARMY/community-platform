import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from './button';
import { ConfirmModal, type ConfirmModalProps } from './confirm-modal';

const meta: Meta<typeof ConfirmModal> = {
  title: 'Overlays/ConfirmModal',
  component: ConfirmModal,
  parameters: {
    docs: {
      description: {
        component:
          'Use ConfirmModal to ask the user to confirm an action before it happens, especially one that is destructive or hard to undo (delete, reject, leave with unsaved changes). It takes a message and confirm text, and can require a checkbox. For anything with more content than a question, use Dialog.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof ConfirmModal>;

function ConfirmModalHarness(props: Partial<ConfirmModalProps>) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="p-8">
      <Button onClick={() => setIsOpen(true)}>Open confirm modal</Button>
      <ConfirmModal
        message={props.message ?? 'Are you sure you want to delete this?'}
        confirmButtonText={props.confirmButtonText ?? 'Delete'}
        cancelButtonText={props.cancelButtonText}
        confirmVariant={props.confirmVariant}
        cancelVariant={props.cancelVariant}
        checkboxLabel={props.checkboxLabel}
        isSubmitting={props.isSubmitting}
        width={props.width}
        isOpen={isOpen}
        handleCancel={() => setIsOpen(false)}
        handleConfirm={() => setIsOpen(false)}
      >
        {props.children}
      </ConfirmModal>
    </div>
  );
}

export const Default: Story = {
  render: () => <ConfirmModalHarness />,
};

export const Destructive: Story = {
  render: () => (
    <ConfirmModalHarness
      message="Are you sure you want to delete this Project?"
      confirmButtonText="Delete"
      confirmVariant="destructive"
    />
  ),
};

export const Submitting: Story = {
  render: () => <ConfirmModalHarness confirmVariant="destructive" isSubmitting />,
};

export const WithCheckbox: Story = {
  render: () => (
    <ConfirmModalHarness
      message="Ban this user?"
      confirmButtonText="Ban user"
      confirmVariant="destructive"
      checkboxLabel="I understand this action cannot be undone"
      width={500}
    />
  ),
};

export const WithChildren: Story = {
  render: () => (
    <ConfirmModalHarness message="Leave this page?" confirmButtonText="Yes">
      <p className="text-muted-foreground">
        You have unsaved changes that will be lost if you leave.
      </p>
    </ConfirmModalHarness>
  ),
};

// Mirrors the Delete Account confirm: shrink the viewport (or the Storybook
// canvas) below the content height to see the body scroll while the action
// buttons stay pinned at the bottom.
export const TallContent: Story = {
  parameters: {
    viewport: {
      options: {
        'mobile-short': {
          name: 'Mobile, short (375 x 320px)',
          styles: { width: '375px', height: '320px' },
          type: 'mobile',
        },
      },
    },
  },
  globals: { viewport: { value: 'mobile-short' } },
  render: () => (
    <ConfirmModalHarness
      message="Delete Account - This action will:"
      confirmButtonText="Delete my account"
      confirmVariant="destructive"
      checkboxLabel="I understand this action cannot be undone"
      width={500}
    >
      <ul>
        <li>Permanently delete your account</li>
        <li>Permanently delete your profile data</li>
        <li>Cancel your active supporter subscription</li>
        <li>Sign you out</li>
      </ul>
    </ConfirmModalHarness>
  ),
};

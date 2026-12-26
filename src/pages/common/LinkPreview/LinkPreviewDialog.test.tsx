import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LinkPreviewDialog } from './LinkPreviewDialog';
import './SocialAppPreview';

const image = 'https://community.org/picture.jpg';
const onSubmit = vi.fn();

const setup = async () => {
  render(
    <form onSubmit={onSubmit}>
      <LinkPreviewDialog
        title="Join us"
        description="Sharing ideas"
        image={image}
        url="https://community.org/news"
      />
    </form>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'See link preview' }));
};

const dialog = () => screen.getByRole('dialog', { name: 'Link preview' });

describe('LinkPreviewDialog', () => {
  beforeEach(() => vi.clearAllMocks());

  it('starts with WhatsApp, without submitting the form around it', async () => {
    await setup();

    expect(dialog()).toHaveTextContent('Join us');
    expect(dialog()).toHaveTextContent('Sharing ideas');
    expect(within(dialog()).getByText('community.org')).toBeInTheDocument();
    expect(screen.getByAltText('Link preview')).toHaveAttribute('src', image);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each(['Facebook', 'X', 'LinkedIn'])('shows the link as %s will', async (app) => {
    await setup();

    await userEvent.click(screen.getByRole('button', { name: app }));

    expect(await within(dialog()).findByText('Join us')).toBeInTheDocument();
    expect(dialog().querySelector(`img[src="${image}"]`)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

import '@testing-library/jest-dom/vitest';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { bannerService } from 'src/pages/common/banner.service';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AlertBanner } from './AlertBanner';

describe('AlertBanner', () => {
  const mockBanner = {
    id: 1,
    text: 'Test Banner',
    url: 'https://example.com',
    createdAt: new Date(),
    modifiedAt: new Date(),
  };

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(bannerService, 'getBanner').mockResolvedValue(mockBanner);
  });

  it('renders banner text', async () => {
    render(<AlertBanner />);
    await waitFor(() => {
      expect(screen.getByText('Test Banner')).toBeInTheDocument();
    });
  });

  it('renders link when url is present', async () => {
    render(<AlertBanner />);
    await waitFor(() => {
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', 'https://example.com');
    });
  });

  it('renders text when url is not present', async () => {
    vi.spyOn(bannerService, 'getBanner').mockResolvedValue({
      id: 1,
      text: 'text no url',
      url: '',
      createdAt: new Date(),
      modifiedAt: new Date(),
    });
    render(<AlertBanner />);
    await waitFor(() => {
      expect(screen.getByText('text no url')).toBeInTheDocument();
    });
  });

  it('renders nothing if no banner text', async () => {
    vi.spyOn(bannerService, 'getBanner').mockResolvedValue({
      id: 1,
      text: '',
      url: '',
      createdAt: new Date(),
      modifiedAt: new Date(),
    });
    const { container } = render(<AlertBanner />);
    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });

  it('hides the banner and remembers it when closed', async () => {
    render(<AlertBanner />);
    const closeButton = await screen.findByRole('button', { name: 'Close banner' });

    fireEvent.click(closeButton);

    expect(screen.queryByText('Test Banner')).not.toBeInTheDocument();
    expect(localStorage.getItem('bannerClosed_1')).toBe('true');
  });

  it('renders nothing if the banner was closed before', async () => {
    localStorage.setItem('bannerClosed_1', 'true');
    const { container } = render(<AlertBanner />);
    await waitFor(() => {
      expect(bannerService.getBanner).toHaveBeenCalled();
    });

    expect(container).toBeEmptyDOMElement();
  });
});

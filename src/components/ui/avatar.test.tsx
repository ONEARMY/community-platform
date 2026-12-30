import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';

const renderAvatar = (src?: string) =>
  render(
    <Avatar>
      <AvatarImage src={src} alt="Ada Lovelace" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>,
  );

describe('Avatar', () => {
  it('leaves loading to the browser, so photos off screen are not downloaded', () => {
    const preload = vi.spyOn(window, 'Image');
    renderAvatar('/ada.webp');

    expect(screen.getByAltText('Ada Lovelace')).toHaveAttribute('loading', 'lazy');
    expect(preload).not.toHaveBeenCalled();
  });

  it('shows the fallback until the photo loads', () => {
    renderAvatar('/ada.webp');
    expect(screen.getByText('AL')).toBeInTheDocument();

    fireEvent.load(screen.getByAltText('Ada Lovelace'));

    expect(screen.queryByText('AL')).not.toBeInTheDocument();
    expect(screen.getByAltText('Ada Lovelace')).not.toHaveClass('invisible');
  });

  it('hides a broken photo and shows the fallback', () => {
    renderAvatar('/missing.webp');
    fireEvent.error(screen.getByAltText('Ada Lovelace'));

    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(screen.getByAltText('Ada Lovelace')).toHaveClass('invisible');
  });

  it('shows the fallback without a photo', () => {
    renderAvatar();

    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(screen.queryByAltText('Ada Lovelace')).not.toBeInTheDocument();
  });
});

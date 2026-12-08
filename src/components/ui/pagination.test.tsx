import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Pagination } from './pagination';

const getPageHref = (page: number) => `?page=${page}`;

const renderLinks = (page: number, totalPages: number) =>
  render(
    <MemoryRouter>
      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </MemoryRouter>,
  );

const visibleItems = () =>
  screen
    .getAllByRole('listitem')
    .map((item) => item.textContent)
    .slice(1, -1);

describe('Pagination', () => {
  const mockOnPageChange = vi.fn();

  beforeEach(() => {
    mockOnPageChange.mockClear();
  });

  describe('rendering', () => {
    it('renders nothing when there is only one page', () => {
      const { container } = renderLinks(1, 1);

      expect(container).toBeEmptyDOMElement();
    });

    it('renders nothing when there are no pages', () => {
      const { container } = renderLinks(1, 0);

      expect(container).toBeEmptyDOMElement();
    });

    it('keeps the pagination data-cy hook', () => {
      renderLinks(1, 10);

      expect(screen.getByRole('navigation')).toHaveAttribute('data-cy', 'pagination');
    });

    it('renders correctly on the first page', () => {
      renderLinks(1, 10);

      expect(screen.getByLabelText('Go to previous page')).toBeDisabled();
      expect(screen.getByLabelText('Go to next page')).toBeEnabled();
      expect(screen.getByLabelText('Go to page 1')).toHaveAttribute('aria-current', 'page');
    });

    it('renders correctly on a middle page', () => {
      renderLinks(5, 10);

      expect(screen.getByLabelText('Go to previous page')).toBeEnabled();
      expect(screen.getByLabelText('Go to next page')).toBeEnabled();
      expect(screen.getByLabelText('Go to page 5')).toHaveAttribute('aria-current', 'page');
    });

    it('renders correctly on the last page', () => {
      renderLinks(10, 10);

      expect(screen.getByLabelText('Go to previous page')).toBeEnabled();
      expect(screen.getByLabelText('Go to next page')).toBeDisabled();
      expect(screen.getByLabelText('Go to page 10')).toHaveAttribute('aria-current', 'page');
    });

    it('keeps the next and previous data-cy hooks', () => {
      renderLinks(5, 10);

      expect(screen.getByLabelText('Go to next page')).toHaveAttribute(
        'data-cy',
        'pagination-icon-paginationSingleRight',
      );
      expect(screen.getByLabelText('Go to previous page')).toHaveAttribute(
        'data-cy',
        'pagination-icon-paginationSingleLeft',
      );
    });
  });

  describe('page numbers', () => {
    it('shows every page when there are few', () => {
      renderLinks(2, 5);

      expect(visibleItems()).toEqual(['1', '2', '3', '4', '5']);
    });

    it('shows a gap after the first pages near the start', () => {
      renderLinks(1, 12);

      expect(visibleItems()).toEqual(['1', '2', '3', '4', '5', '…More pages', '12']);
    });

    it('shows gaps on both sides in the middle', () => {
      renderLinks(5, 12);

      expect(visibleItems()).toEqual(['1', '…More pages', '4', '5', '6', '…More pages', '12']);
    });

    it('shows a gap before the last pages near the end', () => {
      renderLinks(12, 12);

      expect(visibleItems()).toEqual(['1', '…More pages', '8', '9', '10', '11', '12']);
    });
  });

  describe('link mode', () => {
    it('builds links with getPageHref', () => {
      renderLinks(4, 10);

      expect(screen.getByLabelText('Go to next page')).toHaveAttribute('href', '/?page=5');
      expect(screen.getByLabelText('Go to previous page')).toHaveAttribute('href', '/?page=3');
      expect(screen.getByLabelText('Go to page 10')).toHaveAttribute('href', '/?page=10');
    });

    it('does not link the disabled previous and next controls', () => {
      renderLinks(1, 10);

      expect(screen.getByLabelText('Go to previous page')).not.toHaveAttribute('href');
    });
  });

  describe('callback mode', () => {
    const renderCallback = (page: number, totalPages = 10) =>
      render(<Pagination page={page} totalPages={totalPages} onPageChange={mockOnPageChange} />);

    it('calls onPageChange with the next page when next is clicked', () => {
      renderCallback(4);
      fireEvent.click(screen.getByLabelText('Go to next page'));

      expect(mockOnPageChange).toHaveBeenCalledWith(5);
    });

    it('calls onPageChange with the previous page when previous is clicked', () => {
      renderCallback(4);
      fireEvent.click(screen.getByLabelText('Go to previous page'));

      expect(mockOnPageChange).toHaveBeenCalledWith(3);
    });

    it('calls onPageChange with the first page', () => {
      renderCallback(4);
      fireEvent.click(screen.getByLabelText('Go to page 1'));

      expect(mockOnPageChange).toHaveBeenCalledWith(1);
    });

    it('calls onPageChange with the last page', () => {
      renderCallback(4);
      fireEvent.click(screen.getByLabelText('Go to page 10'));

      expect(mockOnPageChange).toHaveBeenCalledWith(10);
    });

    it('does not call onPageChange from the disabled controls', () => {
      renderCallback(1);
      fireEvent.click(screen.getByLabelText('Go to previous page'));

      expect(mockOnPageChange).not.toHaveBeenCalled();
    });
  });
});

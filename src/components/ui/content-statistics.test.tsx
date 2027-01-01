import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ContentStatistics, type IStatistic } from './content-statistics';
import Star from './icons/star.svg?react';

const usefulStat = (overrides: Partial<IStatistic> = {}): IStatistic => ({
  icon: Star,
  label: 'useful',
  stat: 2,
  onOpen: vi.fn().mockResolvedValue([{ displayName: 'Ana' }]),
  modalComponent: (people, onClose) => (
    <div role="dialog">
      {people.map((person) => person.displayName).join(', ')}
      <button type="button" onClick={onClose}>Close</button>
    </div>
  ),
  ...overrides,
});

describe('ContentStatistics', () => {
  it('opens the people list with the loaded data and closes it', async () => {
    const stat = usefulStat();
    render(<ContentStatistics statistics={[stat]} />);

    fireEvent.click(screen.getByRole('button', { name: '2 useful' }));
    expect(await screen.findByRole('dialog')).toHaveTextContent('Ana');
    expect(stat.onOpen).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    ['zero', { stat: 0 }],
    ['without a modal', { modalComponent: undefined }],
  ] as const)('keeps a count %s non-interactive', (_, overrides) => {
    const stat = usefulStat(overrides);
    const { container } = render(<ContentStatistics statistics={[stat]} alwaysShow />);

    const count = container.querySelector('[data-cy="ContentStatistics-useful"]');
    expect(count?.textContent).toBe(String(stat.stat));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText(String(stat.stat)));
    expect(stat.onOpen).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('toggles the mobile disclosure and preserves the selectors', () => {
    const { container } = render(<ContentStatistics statistics={[usefulStat()]} />);
    const toggle = screen.getByRole('button', { name: 'More Information' });
    const row = container.querySelector('[data-cy="ContentStatistics"]');
    const count = screen.getByRole('button', { name: '2 useful' });
    expect(row).toContainElement(count);
    expect(count).toHaveAttribute('data-cy', 'ContentStatistics-useful');
    expect(count.textContent).toBe('2');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('shortens large counts while keeping the full number in aria-label', () => {
    const stat = usefulStat({ label: 'views', stat: 37843, modalComponent: undefined });
    render(<ContentStatistics statistics={[stat]} alwaysShow />);

    const count = screen.getByRole('img', { name: '37843 views' });
    expect(count.textContent).toBe('37.8K');
  });
});

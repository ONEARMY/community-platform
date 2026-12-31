import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { emailGuideReachNames, emailGuideReaders, type NewsFormData } from 'oa-shared';
import { Form } from 'react-final-form';
import { newsService } from 'src/services/newsService';
import { ProfileBadgeService } from 'src/services/profileBadgeService';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NewsReachSection } from './NewsReachSection';

vi.mock('src/services/newsService', () => ({ newsService: { getReachCount: vi.fn() } }));
vi.mock('src/services/profileBadgeService', () => ({
  ProfileBadgeService: { getProfileBadges: vi.fn() },
}));
vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const { members: MEMBERS, everyone: EVERYONE } = emailGuideReaders;
const {
  none: NO_EMAIL,
  all: SMALL_UPDATE,
  important: BIG_UPDATE,
} = emailGuideReachNames;

const getReachCount = vi.mocked(newsService.getReachCount);
let values: Partial<NewsFormData>;

const setup = async (initialValues: Partial<NewsFormData> = {}, isPublished = false) => {
  render(
    <Form
      onSubmit={vi.fn()}
      initialValues={{ profileBadges: null, contentReach: null, ...initialValues }}
      render={(form) => {
        values = form.values;
        return <NewsReachSection isPublished={isPublished} />;
      }}
    />,
  );
  await act(async () => {});
};

const button = (name: string) =>
  screen.getByRole('button', { name: (accessibleName) => accessibleName.startsWith(name) });
const press = (name: string) => fireEvent.click(button(name));
const waitForCount = () => act(() => vi.advanceTimersByTimeAsync(300));

describe('NewsReachSection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getReachCount.mockReset().mockResolvedValue(1234);
    vi.mocked(ProfileBadgeService.getProfileBadges).mockResolvedValue([
      { id: 4, displayName: 'Member', isAudience: true },
      { id: 5, displayName: 'PRO', isAudience: true },
      { id: 6, displayName: 'Supporter', isAudience: false },
    ] as any);
    return () => vi.useRealTimers();
  });

  it('starts on everyone with no size picked and no count', async () => {
    await setup();

    expect(button(EVERYONE)).toHaveAttribute('aria-pressed', 'true');
    for (const name of [NO_EMAIL, SMALL_UPDATE, BIG_UPDATE]) {
      expect(button(name)).toHaveAttribute('aria-pressed', 'false');
    }
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('ticks every audience badge for members only, and keeps at least one', async () => {
    await setup();
    press(MEMBERS);

    expect(values.profileBadges).toEqual(['4', '5']);
    expect(screen.queryByRole('checkbox', { name: 'Supporter' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Member' }));
    expect(values.profileBadges).toEqual(['5']);

    fireEvent.click(screen.getByRole('checkbox', { name: 'PRO' }));
    expect(values.profileBadges).toEqual(['5']);

    press(EVERYONE);
    expect(values.profileBadges).toEqual([null]);
  });

  it.each([
    [NO_EMAIL, 'none'],
    [SMALL_UPDATE, 'all'],
    [BIG_UPDATE, 'important'],
  ])('picks %s, and keeps it when pressed again', async (name, reach) => {
    await setup();
    press(name);
    press(name);

    expect(values.contentReach).toBe(reach);
  });

  it('counts once after quick changes, and again when the readers change', async () => {
    await setup();
    press(SMALL_UPDATE);
    press(BIG_UPDATE);
    await waitForCount();

    expect(getReachCount).toHaveBeenCalledTimes(1);
    expect(getReachCount).toHaveBeenCalledWith([], 'important', expect.any(AbortSignal));
    expect(screen.getByRole('status')).toHaveTextContent('This email goes to 1,234 people.');

    press(MEMBERS);
    await waitForCount();

    expect(getReachCount).toHaveBeenLastCalledWith(
      ['4', '5'],
      'important',
      expect.any(AbortSignal),
    );
  });

  it('says when there is no email, without counting', async () => {
    await setup();
    press(NO_EMAIL);
    await waitForCount();

    expect(screen.getByRole('status')).toHaveTextContent(
      'No email. The post is only on the platform.',
    );
    expect(getReachCount).not.toHaveBeenCalled();
  });

  it('says when the count failed', async () => {
    getReachCount.mockRejectedValue(new Error('down'));
    await setup({ contentReach: 'all' });
    await waitForCount();

    expect(screen.getByRole('status')).toHaveTextContent("We couldn't count the readers.");
  });

  it('is read-only once published', async () => {
    await setup({ contentReach: 'important', profileBadges: ['5'] }, true);

    expect(button(EVERYONE)).toBeDisabled();
    expect(button(BIG_UPDATE)).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'PRO' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

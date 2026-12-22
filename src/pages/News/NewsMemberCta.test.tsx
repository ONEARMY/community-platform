import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { trackEvent } from 'src/common/Analytics';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type NewsCta, NewsMemberCta } from './NewsMemberCta';

vi.mock('src/common/Analytics', () => ({ trackEvent: vi.fn() }));

const EMAIL_SEARCH = '?utm_source=notification&utm_medium=email';

const setup = (cta: Partial<NewsCta> = {}, url = '/news/members-only') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <NewsMemberCta
        cta={{
          title: 'Join us',
          body: 'Members read everything',
          imageUrl: null,
          actionLabel: 'Become a member',
          actionUrl: '/support',
          helpLink: '/academy',
          isLoggedIn: false,
          isFromEmail: false,
          ...cta,
        }}
      />
    </MemoryRouter>,
  );

const logInReturnUrl = () => {
  const href = screen.getByRole('link', { name: 'Log in' }).getAttribute('href') as string;
  const { pathname, searchParams } = new URL(href, 'http://localhost');

  expect(pathname).toBe('/sign-in');

  return searchParams.get('returnUrl');
};

describe('NewsMemberCta', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('logged out, from an email', () => {
    it('welcomes the member back instead of showing the call to action', () => {
      setup({ isFromEmail: true });

      expect(screen.getByRole('heading', { name: 'Good to see you again!' })).toBeInTheDocument();
      expect(
        screen.getByText('Log in to read this post and join the conversation.'),
      ).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'See how to join' })).toHaveAttribute(
        'href',
        '/support',
      );
      expect(screen.queryByText('Join us')).not.toBeInTheDocument();
      expect(screen.queryByText('How does it work?')).not.toBeInTheDocument();
    });

    it('shows without a call to action title', () => {
      setup({ isFromEmail: true, title: null });

      expect(screen.getByRole('heading', { name: 'Good to see you again!' })).toBeInTheDocument();
    });

    it('hides how to join when the badge has no action link', () => {
      setup({ isFromEmail: true, actionUrl: null });

      expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
      expect(screen.queryByText(/Not a member yet/)).not.toBeInTheDocument();
    });

    it('returns to the comments without the email tags', () => {
      setup({ isFromEmail: true }, `/news/members-only${EMAIL_SEARCH}#discussion`);

      expect(logInReturnUrl()).toBe('/news/members-only#discussion');
    });

    it('returns to the post when the email link had no hash', () => {
      setup({ isFromEmail: true }, `/news/members-only${EMAIL_SEARCH}`);

      expect(logInReturnUrl()).toBe('/news/members-only');
    });

    it('tracks the log in as coming from an email', () => {
      setup({ isFromEmail: true });
      fireEvent.click(screen.getByRole('link', { name: 'Log in' }));

      expect(trackEvent).toHaveBeenCalledWith({
        action: 'clickLogin',
        category: 'news',
        label: 'email',
      });
    });
  });

  describe('logged out, from anywhere else', () => {
    it('adds a log in link to the call to action', () => {
      setup();

      expect(screen.getByRole('heading', { name: 'Join us' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Become a member' })).toBeInTheDocument();
      expect(screen.getByText(/Already a member\?/)).toBeInTheDocument();
      expect(logInReturnUrl()).toBe('/news/members-only');
    });

    it('shows nothing without a call to action title', () => {
      const { container } = setup({ title: null });

      expect(container).toBeEmptyDOMElement();
    });

    it('tracks the log in as the default', () => {
      setup();
      fireEvent.click(screen.getByRole('link', { name: 'Log in' }));

      expect(trackEvent).toHaveBeenCalledWith({
        action: 'clickLogin',
        category: 'news',
        label: 'default',
      });
    });
  });

  describe('logged in without the badge', () => {
    it.each([false, true])('keeps the call to action when isFromEmail is %s', (isFromEmail) => {
      setup({ isLoggedIn: true, isFromEmail });

      expect(screen.getByRole('heading', { name: 'Join us' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Become a member' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'How does it work?' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument();
    });

    it('shows nothing without a call to action title, even from an email', () => {
      const { container } = setup({ isLoggedIn: true, isFromEmail: true, title: null });

      expect(container).toBeEmptyDOMElement();
    });
  });
});

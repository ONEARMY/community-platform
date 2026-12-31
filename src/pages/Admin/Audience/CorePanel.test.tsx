import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { CoreDetails } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { coreDetails } from './audience.fixtures';
import { CorePanel } from './CorePanel';
import { audienceLabels } from './labels';

const labels = audienceLabels.core;

const renderPanel = (details: CoreDetails) =>
  render(
    <MemoryRouter>
      <CorePanel details={details} />
    </MemoryRouter>,
  );

const getRow = (name: string) => screen.getByRole('cell', { name }).closest('tr') as HTMLElement;

describe('CorePanel', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-14T12:00:00Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows how many people hold each role', () => {
    renderPanel(coreDetails);

    const roles = within(screen.getByRole('list'))
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(roles).toEqual([
      `${labels.roles.admin}6`,
      `${labels.roles.editor}5`,
      `${labels.roles.moderator}9`,
      `${labels.roles.beta_tester}4`,
    ]);
  });

  it('lists accounts with their roles, linked to their profile', () => {
    renderPanel(coreDetails);

    expect(screen.getAllByRole('row')).toHaveLength(9);
    expect(getRow('Hana K.')).toHaveTextContent('Admin, Editor');
    expect(getRow('Jo L.')).toHaveTextContent(labels.roles.beta_tester);
    expect(screen.getByRole('button', { name: 'Hana K.' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
  });

  it('highlights anyone inactive for more than 90 days', () => {
    renderPanel(coreDetails);

    expect(within(getRow('Jo L.')).getByText('about 1 year ago')).toHaveClass('font-semibold');
    expect(within(getRow('Iván M.')).getByText('5 months ago')).toHaveClass('font-semibold');
    expect(within(getRow('Hana K.')).getByText('14 days ago')).not.toHaveClass('font-semibold');
  });

  it('highlights anyone who has never been active', () => {
    renderPanel({
      ...coreDetails,
      accounts: [{ ...coreDetails.accounts[0], username: null, last_active: null }],
    });

    expect(within(getRow('Jo L.')).getByText(labels.never)).toHaveClass('font-semibold');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});

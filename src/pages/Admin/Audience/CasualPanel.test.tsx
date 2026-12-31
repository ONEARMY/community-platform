import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { casualDetails } from './audience.fixtures';
import { CasualPanel } from './CasualPanel';
import { audienceLabels } from './labels';

const labels = audienceLabels.casual;

const getList = (heading: string) =>
  within(screen.getByRole('heading', { name: heading }).parentElement as HTMLElement).getByRole(
    'list',
  );

describe('CasualPanel', () => {
  it('shows when people were last active, in order', () => {
    render(<CasualPanel details={casualDetails} hasMessaging />);

    const rows = within(getList(labels.lastActiveHeading)).getAllByRole('listitem');
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent(`${labels.lastActive.days_91_to_180}1,310`);
    expect(rows[1]).toHaveTextContent(`${labels.lastActive.months_6_to_12}1,904`);
    expect(rows[2]).toHaveTextContent(`${labels.lastActive.over_12_months}3,486`);
    expect(rows[3]).toHaveTextContent(`${labels.lastActive.never}1,712`);
  });

  it('shows who could come back', () => {
    render(<CasualPanel details={casualDetails} hasMessaging />);

    expect(screen.getByText(labels.aboutIntro)).toBeInTheDocument();
    expect(screen.getByText(labels.visitedRecently.title).parentElement).toHaveTextContent(
      '2,310',
    );
    expect(screen.getByText(labels.signedUpRecently.title).parentElement).toHaveTextContent('412');
    expect(screen.getByText(labels.wereActiveBefore.title).parentElement).toHaveTextContent(
      '6,700',
    );
    expect(screen.getByText(labels.getEmails.title).parentElement).toHaveTextContent('6,120');
    expect(screen.getByText(labels.tip)).toBeInTheDocument();
  });

  it('shows messages when messaging is on', () => {
    render(<CasualPanel details={casualDetails} hasMessaging />);

    expect(screen.getByRole('heading', { name: audienceLabels.messagesHeading })).toBeInTheDocument();
    expect(screen.getByText(labels.sentMessage.title).parentElement).toHaveTextContent('0');
    expect(screen.getByText(labels.receivedMessage.title).parentElement).toHaveTextContent('286');
  });

  it('hides messages when messaging is off', () => {
    render(<CasualPanel details={casualDetails} hasMessaging={false} />);

    expect(screen.queryByRole('heading', { name: audienceLabels.messagesHeading })).not.toBeInTheDocument();
    expect(screen.queryByText(labels.sentMessage.title)).not.toBeInTheDocument();
    expect(screen.queryByText(labels.receivedMessage.title)).not.toBeInTheDocument();
  });

  it('shows the year joined newest first, with the oldest year as "or earlier"', () => {
    render(
      <CasualPanel
        details={{
          ...casualDetails,
          joined_by_year: [...casualDetails.joined_by_year].reverse(),
        }}
        hasMessaging
      />,
    );

    const rows = within(getList(labels.yearJoinedHeading)).getAllByRole('listitem');
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent('20261,240');
    expect(rows[1]).toHaveTextContent('20251,890');
    expect(rows[2]).toHaveTextContent('20242,210');
    expect(rows[3]).toHaveTextContent(`${labels.yearOrEarlier(2023)}3,072`);
  });

  it('still shows its headings when the segment is empty', () => {
    render(
      <CasualPanel
        details={{
          ...casualDetails,
          last_active: { days_91_to_180: 0, months_6_to_12: 0, over_12_months: 0, never: 0 },
          joined_by_year: [],
        }}
        hasMessaging
      />,
    );

    expect(screen.getByRole('heading', { name: audienceLabels.whoHeading })).toBeInTheDocument();
    expect(within(getList(labels.yearJoinedHeading)).queryAllByRole('listitem')).toHaveLength(0);
  });
});

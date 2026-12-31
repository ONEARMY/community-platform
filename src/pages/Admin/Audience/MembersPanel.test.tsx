import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { membersDetails } from './audience.fixtures';
import { audienceLabels } from './labels';
import { MembersPanel } from './MembersPanel';

const labels = audienceLabels.members;

const expectTile = (title: string, count: string) =>
  expect(screen.getByText(title).previousElementSibling).toHaveTextContent(count);

const expectBar = (label: string, count: string) =>
  expect(screen.getByText(label).nextElementSibling).toHaveTextContent(count);

describe('MembersPanel', () => {
  it('shows status and tier', () => {
    render(<MembersPanel details={membersDetails} hasMessaging />);

    expectBar(labels.status.active, '1,702');
    expectBar(labels.status.pause_planned, '61');
    expectBar(labels.status.paused, '118');
    expectBar(labels.status.set_to_end, '67');
    expectBar('Tier 1', '1,104');
    expectBar('Tier 2', '512');
    expectBar('Tier 3', '214');
    expectBar('PRO', '118');
  });

  it('shows who has finished signing up, and how long the rest have waited', () => {
    render(<MembersPanel details={membersDetails} hasMessaging />);

    expectTile(labels.signupComplete.title, '1,786');
    expectTile(labels.noUsername.title, '162');
    expectBar(labels.noUsernameByTime.under_1_week, '22');
    expectBar(labels.noUsernameByTime.weeks_1_to_4, '31');
    expectBar(labels.noUsernameByTime.months_1_to_3, '44');
    expectBar(labels.noUsernameByTime.over_3_months, '65');
  });

  it('shows messages when messaging is on', () => {
    render(<MembersPanel details={membersDetails} hasMessaging />);

    expectTile(audienceLabels.sentMessage.title, '640');
    expectTile(audienceLabels.receivedMessage.title, '512');
  });

  it('hides messages when messaging is off', () => {
    render(<MembersPanel details={membersDetails} hasMessaging={false} />);

    expect(
      screen.queryByRole('heading', { name: audienceLabels.messagesHeading }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(audienceLabels.sentMessage.title)).not.toBeInTheDocument();
  });
});

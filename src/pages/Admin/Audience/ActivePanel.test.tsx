import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ActivePanel } from './ActivePanel';
import { activeDetails, activeDetailsSingleProfileType } from './audience.fixtures';
import { audienceLabels } from './labels';

const labels = audienceLabels.active;

const expectTile = (title: string, count: string) =>
  expect(screen.getByText(title).previousElementSibling).toHaveTextContent(count);

const expectBar = (label: string, count: string) =>
  expect(screen.getByText(label).nextElementSibling).toHaveTextContent(count);

const getCells = (name: string) =>
  within(screen.getByRole('cell', { name }).closest('tr') as HTMLElement)
    .getAllByRole('cell')
    .map((cell) => cell.textContent);

describe('ActivePanel', () => {
  it('shows why people are here and what they do', () => {
    render(<ActivePanel details={activeDetails} hasMessaging hasProfileTypes />);

    expectBar(labels.reasons.activeMemberProfile, '2,940');
    expectBar(labels.reasons.otherProfileType, '1,166');
    expectTile(labels.contributors.title, '1,720');
    expectTile(labels.otherActionsOnly.title, '1,830');
    expectTile(labels.quietSpaces.title, '556');
  });

  it('shows messages sent, received and both', () => {
    render(<ActivePanel details={activeDetails} hasMessaging hasProfileTypes />);

    expectTile(audienceLabels.sentMessage.title, '1,140');
    expectTile(audienceLabels.receivedMessage.title, '1,530');
    expectTile(labels.bothMessages.title, '410');
  });

  it('shows each profile type with its share of accounts', () => {
    render(<ActivePanel details={activeDetails} hasMessaging hasProfileTypes />);

    expect(screen.getAllByRole('row')).toHaveLength(6);
    expect(getCells('Workspace')).toEqual([
      'Workspace',
      '612',
      '340 (55.6%)',
      '190 (31%)',
      '402 (65.7%)',
    ]);
    expect(
      screen.queryByRole('heading', { name: labels.contributionsHeading }),
    ).not.toBeInTheDocument();
  });

  it('hides every messaging figure when messaging is off', () => {
    render(<ActivePanel details={activeDetails} hasMessaging={false} hasProfileTypes />);

    expect(
      screen.queryByRole('heading', { name: audienceLabels.messagesHeading }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: labels.table.messaged }),
    ).not.toBeInTheDocument();
    expect(getCells('Workspace')).toHaveLength(4);
    expect(screen.queryByText(new RegExp(labels.messagedSource))).not.toBeInTheDocument();
  });

  it('shows contributions by type when there is only one profile type', () => {
    render(
      <ActivePanel
        details={activeDetailsSingleProfileType}
        hasMessaging
        hasProfileTypes={false}
      />,
    );

    expect(screen.getByText(labels.aboutMemberOnly.heading)).toBeInTheDocument();
    expectBar(labels.contributions.comments, '3,240');
    expectBar(labels.contributions.questions, '410');
    expectBar(labels.contributions.projects, '186');
    expectBar(labels.contributions.research_updates, '142');
    expectBar(labels.contributions.remakes, '64');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByText(labels.quietSpaces.title)).not.toBeInTheDocument();
    expect(screen.queryByText(labels.reasons.otherProfileType)).not.toBeInTheDocument();
  });
});

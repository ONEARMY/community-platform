import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import {
  type EmailGuideRow,
  emailGuide,
  emailGuideLabels,
  emailGuideLegend,
  emailGuideReachNames,
} from 'oa-shared';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EmailGuide } from './EmailGuide';
import { EmailGuideDialog } from './EmailGuideDialog';

const [bigUpdate, , noEmail] = emailGuide;

const cellsOf = ({ reach }: EmailGuideRow) =>
  within(
    screen.getByRole('rowheader', { name: new RegExp(emailGuideReachNames[reach]) }).closest('tr')!,
  ).getAllByRole('cell');

describe('EmailGuide', () => {
  it('says who gets a big members-only update', () => {
    render(<EmailGuide />);
    const [membersOnly] = cellsOf(bigUpdate);

    expect(membersOnly).toHaveTextContent(`${emailGuideLabels.goal}: ${bigUpdate.members.goal}`);
    expect(membersOnly).toHaveTextContent(`${emailGuideLegend.email}: ${bigUpdate.members.email}`);
    expect(membersOnly).toHaveTextContent(
      `${emailGuideLegend.preview}: ${bigUpdate.members.preview}`,
    );
    expect(within(membersOnly).getByRole('img', { name: '3 of 4' })).toBeInTheDocument();
  });

  it('leaves out the preview when everyone can read it', () => {
    render(<EmailGuide />);
    const [, everyone] = cellsOf(bigUpdate);

    expect(everyone).toHaveTextContent(`${emailGuideLegend.read}: ${bigUpdate.everyone.read}`);
    expect(everyone).not.toHaveTextContent(emailGuideLegend.preview);
  });

  it('shows no goal and no reach without an email', () => {
    render(<EmailGuide />);
    const [membersOnly] = cellsOf(noEmail);

    expect(membersOnly).not.toHaveTextContent(`${emailGuideLabels.goal}:`);
    expect(within(membersOnly).getByRole('img', { name: '0 of 4' })).toBeInTheDocument();
  });
});

describe('EmailGuideDialog', () => {
  it('closes with Escape and returns focus to the button', async () => {
    const user = userEvent.setup();
    render(<EmailGuideDialog />);
    const button = screen.getByRole('button', { name: 'Who gets what' });

    await user.click(button);
    const dialog = await screen.findByRole('dialog', { name: 'Who gets what' });
    expect(within(dialog).getByRole('table')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Close' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });
});

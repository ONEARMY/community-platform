import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MODERATIONS, ModerationRecord } from 'oa-shared';
import { describe, expect, it } from 'vitest';
import { adminLabels } from './labels';
import { ModerationBadge } from './ModerationBadge';

describe('ModerationBadge', () => {
  it.each(MODERATIONS)('names %s and says what it means', async (status) => {
    render(<ModerationBadge status={status} />);

    expect(screen.getByText(ModerationRecord[status])).toBeInTheDocument();

    await userEvent.tab();

    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      adminLabels.moderationMeanings[status],
    );
  });
});

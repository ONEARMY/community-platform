import '@testing-library/jest-dom/vitest';

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DraftButton from './DraftButton';

describe('Draft Button', () => {
  it('displays back label', () => {
    const { getByText } = render(
      <DraftButton showDrafts={true} draftCount={10} handleShowDrafts={() => {}} />,
    );

    expect(getByText('Back to list')).toBeInTheDocument();
  });

  it('displays count label', () => {
    const count = 10;
    const { getByText } = render(
      <DraftButton showDrafts={false} draftCount={10} handleShowDrafts={() => {}} />,
    );

    expect(getByText('My drafts' + ` (${count})`)).toBeInTheDocument();
  });
});

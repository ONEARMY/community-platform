import { discussionLabels } from 'src/common/labels';
import '@testing-library/jest-dom/vitest';

import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { HideDiscussionContainer } from './HideDiscussionContainer';

describe('HideDiscussionContainer', () => {
  it('can be opened/closed', () => {
    const { getByText } = render(
      <HideDiscussionContainer commentCount={0}>
        <>Hidden</>
      </HideDiscussionContainer>,
    );
    const button = getByText(discussionLabels.start);
    expect(() => getByText('Hidden')).toThrow();

    fireEvent.click(button);
    getByText(discussionLabels.collapse);
    expect(getByText('Hidden')).toBeInTheDocument();
  });

  it('renders right text for 1 comment', () => {
    const { getByText } = render(
      <HideDiscussionContainer commentCount={1}>
        <></>
      </HideDiscussionContainer>,
    );
    expect(getByText(discussionLabels.viewOne)).toBeInTheDocument();
  });

  it('renders right text for 567 comments', () => {
    const { getByText } = render(
      <HideDiscussionContainer commentCount={567}>
        <></>
      </HideDiscussionContainer>,
    );
    expect(getByText('View 567 comments')).toBeInTheDocument();
  });
});

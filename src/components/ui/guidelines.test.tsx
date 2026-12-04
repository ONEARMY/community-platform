import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Guidelines } from './guidelines';

describe('Guidelines', () => {
  it('renders the title and numbered steps', () => {
    const { getByText, getByRole } = render(
      <Guidelines
        title="How does it work?"
        steps={[<>Choose a topic you want to research</>, <>Write your introduction</>]}
      />,
    );

    expect(getByRole('heading', { level: 2, name: 'How does it work?' })).toBeInTheDocument();
    expect(getByText('1.', { exact: false })).toHaveTextContent(
      '1. Choose a topic you want to research',
    );
    expect(getByText('2.', { exact: false })).toHaveTextContent('2. Write your introduction');
  });
});

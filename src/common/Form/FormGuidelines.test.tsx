import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormGuidelines } from './FormGuidelines';

describe('FormGuidelines', () => {
  it('renders the title and the steps as an ordered list', () => {
    render(
      <FormGuidelines
        title="How does it work?"
        steps={['Choose a topic you want to research', 'Write your introduction']}
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'How does it work?' })).toBeInTheDocument();
    const steps = screen.getAllByRole('listitem');
    expect(steps.map((step) => step.textContent)).toEqual([
      'Choose a topic you want to research',
      'Write your introduction',
    ]);
  });
});

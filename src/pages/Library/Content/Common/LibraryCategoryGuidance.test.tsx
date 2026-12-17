import { faker } from '@faker-js/faker';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LibraryCategoryGuidance } from './LibraryCategoryGuidance';
import { LibraryFormProvider } from './LibraryFormProvider';

describe('LibraryCategoryGuidance', () => {
  it('renders expected main content when a category that exists is present', async () => {
    render(
      <LibraryFormProvider>
        <LibraryCategoryGuidance
          category={{
            id: 1,
            createdAt: faker.date.past(),
            modifiedAt: faker.date.past(),
            name: 'Moulds',
            type: 'projects',
            description: 'A category for moulds',
            imageUrl: '',
          }}
          type="main"
        />
      </LibraryFormProvider>,
    );

    const guidanceFirstLine = 'Cover image should show the fully built mould<br/>Steps we suggest: <ol><li>Explain the mould</li><li>Mention tools required</li><li>Challenges producing the mould</li><li>Explain how to use the mould</li><li>Tips & tricks</li><li>Show the final product</li><li>Link to the Bazar if you sell it there</li></ol>'.slice(0, 40);

    await screen.findByText(guidanceFirstLine, { exact: false });
  });

  it('renders nothing when not visible', () => {
    const { container } = render(
      <LibraryFormProvider>
        <LibraryCategoryGuidance category={undefined} type="main" />
      </LibraryFormProvider>,
    );

    expect(container.innerHTML).toBe('');
  });
});

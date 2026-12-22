import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import type { Moderation } from 'oa-shared';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { adminLabels } from 'src/pages/Admin/labels';
import { FactoryAdminOrganisation } from 'src/test/factories/profile';
import { describe, expect, it, vi } from 'vitest';
import { ModerateOrganisationDialog } from './ModerateOrganisationDialog';

const renderDialog = (moderation: Moderation) => {
  const router = createMemoryRouter([
    {
      path: '/',
      element: (
        <ModerateOrganisationDialog
          organisation={FactoryAdminOrganisation({ moderation })}
          onOpenChange={vi.fn()}
        />
      ),
    },
  ]);

  render(<RouterProvider router={router} />);
};

describe('ModerateOrganisationDialog', () => {
  it.each<[Moderation, string]>([
    ['awaiting-moderation', "They won't get an email for this status."],
    ['improvements-needed', "They'll see this feedback and get an email."],
    ['rejected', "They'll see this feedback and get an email."],
    ['accepted', "They'll get an email. It won't include this feedback."],
  ])('explains what %s means and who gets an email', async (moderation, emailHint) => {
    renderDialog(moderation);

    expect(await screen.findByText(adminLabels.moderationMeanings[moderation])).toBeInTheDocument();
    expect(screen.getByText(emailHint)).toBeInTheDocument();
    expect(screen.getByText('This also updates their map pin.')).toBeInTheDocument();
  });
});

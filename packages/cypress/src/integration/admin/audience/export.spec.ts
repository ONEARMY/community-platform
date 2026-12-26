import { MOCK_DATA } from '../../../data';
import {
  admin,
  badgeHolders,
  countIn,
  csvCell,
  joinedBefore2022,
  matchText,
  member,
  memberResearch,
  memberSubscription,
  notContactable,
  remaker,
  remakerRemakes,
  today,
  workspace,
  workspaceFirstPlastic,
  workspaceImpactField,
  workspaces,
} from '../../../utils/userExport';

describe('[Admin - Audience - Export]', () => {
  beforeEach(() => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/users/export');
    cy.contains('h1', 'Export');
    cy.contains('[data-cy=export-count]', /\d+ people match/)
      .invoke('text')
      .as('everyone', { type: 'static' });
  });

  it('[Admin chooses who to include]', () => {
    cy.step('Everyone is included to start with');
    cy.expectOptionTicked('Profile type', 'Workspace', true);
    cy.expectOptionTicked('Badge held', 'No badge', true);
    cy.expectDate('From', '2010-01-01');
    cy.expectDate('To', today);

    cy.step('Admin leaves out workspaces');
    cy.toggleOption('Profile type', 'Workspace');
    cy.location('search').should('contain', 'type=');
    cy.get('@everyone').then((everyone) => {
      cy.expectExportCount(matchText(countIn(everyone) - workspaces.length));
    });

    cy.step('Select none leaves no one to download');
    cy.pressButton('Select no profile types or badges');
    cy.expectOptionTicked('Profile type', 'Workspace', false);
    cy.expectOptionTicked('Badge held', 'No badge', false);
    cy.expectExportCount(matchText(0));
    cy.contains('No one matches these filters. Try removing one.');
    cy.contains('button', 'Download CSV').should('be.disabled');

    cy.step('Select all brings back everyone');
    cy.pressButton('Select all profile types and badges');
    cy.location('search').should('not.contain', 'type=').and('not.contain', 'badge=');
    cy.get('@everyone').then((everyone) => {
      cy.expectExportCount(String(everyone));
    });

    cy.step('Admin leaves out people without a badge');
    cy.toggleOption('Badge held', 'No badge');
    cy.expectExportCount(matchText(badgeHolders.length));
    cy.toggleOption('Badge held', 'No badge');
    cy.location('search').should('not.contain', 'badge=');

    cy.step('Admin includes only people they can contact');
    cy.toggleCheckbox('Only people we can contact');
    cy.get('@everyone').then((everyone) => {
      cy.expectExportCount(matchText(countIn(everyone) - notContactable.length));
    });
    cy.toggleCheckbox('Only people we can contact');
    cy.location('search').should('not.contain', 'contactable');

    cy.step('Admin includes only people who joined before 2022');
    cy.typeDate('To', '2021-12-31');
    cy.location('search').should('contain', 'to=2021-12-31');
    cy.expectExportCount(matchText(joinedBefore2022.length));

    cy.step('Clearing the date brings back everyone');
    cy.clearDate('To');
    cy.expectDate('To', today);
    cy.get('@everyone').then((everyone) => {
      cy.expectExportCount(String(everyone));
    });
  });

  it('[Admin downloads the standard export]', () => {
    const fileName = `${Cypress.env('TENANT_ID')}-users-${today}.csv`;

    cy.contains('No exports yet. Your downloads will show here.');

    cy.step('Impact fields start closed but ticked');
    cy.contains(/^(\d+) of \1 ticked$/);
    cy.expectCheckboxHidden(workspaceImpactField);
    cy.pressButton('Show impact fields');
    cy.expectCheckboxTicked(workspaceImpactField, true);

    cy.step('Admin must choose at least one field');
    cy.pressButton('Select no fields');
    cy.contains('Choose at least one field to download.');
    cy.contains('button', 'Download CSV').should('be.disabled');

    cy.step('Admin downloads the standard export');
    cy.pressButton('Standard export');
    cy.contains('button', 'Download CSV').should('be.enabled').click();

    cy.step('Counts include drafts and deleted content');
    expect(memberResearch.some(({ deleted }) => deleted)).to.equal(true);
    expect(memberResearch.some(({ is_draft }) => is_draft)).to.equal(true);
    cy.readFile(`src/downloads/${fileName}`).then((csv: string) => {
      expect(csv.split('\r\n')[0]).to.contain('profiles.id,profiles.username,auth.users.email');
      expect(csvCell(csv, member.username, 'research_count')).to.equal(
        String(memberResearch.length),
      );
    });

    cy.step('The CSV has sign-up, activity and membership details');
    cy.readFile(`src/downloads/${fileName}`).then((csv: string) => {
      expect(csvCell(csv, member.username, 'profiles.signup_source')).to.equal('membership');
      expect(csvCell(csv, member.username, 'profiles.last_visited')).to.match(/^2026-12-01/);
      expect(Number(csvCell(csv, member.username, 'comments_count'))).to.be.greaterThan(0);
      expect(csvCell(csv, remaker.username, 'remakes_count')).to.equal(
        String(remakerRemakes.length),
      );
      expect(csvCell(csv, member.username, 'stripe_subscriptions.status')).to.equal(
        memberSubscription.status,
      );
      expect(csvCell(csv, member.username, 'membership_tier')).to.equal(
        MOCK_DATA.badges[0].display_name,
      );
      expect(csvCell(csv, member.username, 'stripe_subscriptions.first_paid_at')).to.match(
        /^2024-03-01/,
      );
    });

    cy.step('The CSV has impact answers for every year');
    cy.readFile(`src/downloads/${fileName}`).then((csv: string) => {
      expect(csvCell(csv, workspace.username, workspaceImpactField)).to.equal(
        String(workspaceFirstPlastic),
      );
      expect(csvCell(csv, member.username, workspaceImpactField)).to.equal('');
    });

    cy.step('The export shows in the history');
    cy.contains('tr', admin.displayName).find(`a[href="/u/${admin.username}"]`);

    cy.step('Admin saves a smaller standard export');
    cy.contains('button', 'Save as standard export').should('be.disabled');
    cy.pressButton('Select no fields');
    cy.expectCheckboxTicked('profiles.id', false);
    cy.toggleCheckbox('profiles.username');
    cy.expectCheckboxTicked('profiles.username', true);
    cy.pressButton('Save as standard export');
    cy.contains('Standard export saved. It now has 1 field.');

    cy.step('The saved fields are ticked when the page opens');
    cy.visit('/admin/users/export');
    cy.expectCheckboxTicked('profiles.username', true);
    cy.expectCheckboxTicked('profiles.id', false);
    cy.contains('button', 'Save as standard export').should('be.disabled');
  });
});

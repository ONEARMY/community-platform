import { DifficultyLevelRecord } from 'oa-shared';
import { users } from 'oa-shared/mocks/data';
import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const library = MOCK_DATA.projects;
const member = getTenantUser(users.howto_creator);

describe('[Library]', () => {
  beforeEach(() => {
    cy.visit('/library');
  });

  describe('[List Library Projects]', () => {
    it('[By Everyone]', () => {
      const project = library[0];

      cy.step('Has expected page title');
      cy.title().should('include', `Library`);
      cy.step('Displays Item count');
      cy.expectListedItemCount('projects');

      cy.step('Can search for items');
      cy.get('[data-cy=library-search-box]').click().type('brick');
      cy.get('[data-cy=card]').its('length').should('be.eq', 1);

      cy.step('All basic info displayed on each card');
      const projectUrl = `/library/${project.slug}`;
      // const coverFileRegex = /howto-intro.jpg/

      cy.get('[data-cy=card]').within(() => {
        cy.contains(project.title).should('be.visible');
        // cy.get('img').should('have.attr', 'src').and('match', coverFileRegex)
        cy.get('[data-cy=Username]').contains(users.settings_workplace_new.username);
        cy.get('[data-cy=category]').contains('Machines');
        cy.get('h2 a').should('have.attr', 'href').and('eq', projectUrl);
      });

      cy.step('Can clear search');
      cy.get('[data-cy=close]').click();
      cy.get('[data-cy=card]').its('length').should('be.above', 1);

      cy.step('Can select a category to limit items displayed');
      cy.get('[data-cy=category]').contains('Moulds');
      cy.get('[data-cy=CategoryHorizonalList]').within(() => {
        cy.contains('Machines').click();
      });
      cy.get('[data-cy=CategoryHorizonalList-Item-active]');
      cy.get('[data-cy=category]').contains('Machines');
      cy.get('[data-cy=category]').contains('Moulds').should('not.exist');

      cy.step('On a phone, sorting is in a dialog');
      cy.viewport(375, 812);
      cy.visit('/library');
      cy.location('search').should('include', 'sort=MostUsefulLastWeek');
      cy.sortListOnPhone('Most Comments');
      cy.location('search').should('include', 'sort=MostComments');
      cy.get('[data-cy=card]').first().should('contain', project.title);

      cy.step('On a phone, search opens from an icon');
      cy.searchListOnPhone('brick');
      cy.contains('1 item for "brick"');
      cy.get('[data-cy=card]').should('have.length', 1).and('contain', project.title);
    });

    it('[Pagination resets after search]', () => {
      cy.visit('/library?page=2');
      cy.url().should('include', 'sort=MostUsefulLastWeek');

      cy.step('Search while viewing a later page');
      cy.get('[data-cy=library-search-box]').should('be.enabled').click().type('brick');

      cy.step('Verify the search resets pagination');
      cy.url().should('include', 'q=brick');
      cy.url().should('not.include', 'page=');
      cy.get('[data-cy=card]').should('have.length', 1);

      cy.visit('/library?page=2');
      cy.url().should('include', 'sort=MostUsefulLastWeek');

      cy.step('Filter while viewing a later page');
      cy.get('[data-cy=CategoryHorizonalList]').within(() => {
        cy.contains('Machines').click();
      });

      cy.step('Verify the category filter resets pagination');
      cy.url().should('include', 'category=');
      cy.url().should('not.include', 'page=');
      cy.get('[data-cy=CategoryHorizonalList-Item-active]').should('be.visible');
    });

    it('[Cards line up]', () => {
      const longTitle = 'A long project title that wraps onto a few lines '.repeat(3).trim();

      cy.intercept('GET', '/api/projects?*', (req) => {
        req.continue((res) => {
          res.body.items[0].title = longTitle;
        });
      });
      cy.visit('/library');
      cy.get('[data-cy=card]').first().should('contain', longTitle);

      cy.step('The first two cards line up at the bottom');
      cy.get('[data-cy=card-footer]').should(($footers) => {
        const [first, second] = [...$footers].map((el) =>
          Math.round(el.getBoundingClientRect().bottom),
        );
        expect(first).to.equal(second);
      });
    });
  });

  describe('[Read a project]', () => {
    const itemUrl = '/library/make-an-interlocking-brick';
    // const coverFileRegex = /brick-12-1.jpg/

    describe('[By Everyone]', () => {
      it('[See all info]', () => {
        const item = library[0];

        cy.step('Old url pattern redirects to the new location');
        cy.visit(itemUrl);

        cy.step('Edit button is not available');
        cy.get('[data-cy=edit]').should('not.exist');

        cy.step('Project has basic info');
        cy.title().should('eq', `${item.title} - Library - Test Site`);

        cy.step('All metadata visible');
        cy.get('[data-cy=ContentStatistics-views]').contains(/\d/);
        cy.get('[data-cy=ContentStatistics-useful]').contains(/\d/);
        cy.get('[data-cy=ContentStatistics-comments]').contains(/\d/);
        cy.get('[data-cy=ContentStatistics-steps]').contains(/\d/);

        cy.get('[data-cy=library-basis]').then(($summary) => {
          expect($summary).to.contain(users.settings_workplace_new.username, 'Author');
          expect($summary).to.contain('edit', 'Edit');
          expect($summary).to.contain('Make an interlocking brick', 'Title');
          expect($summary).to.contain('show you how to make a brick using the injection machine', 'Description');
          expect($summary).to.contain('3-4 weeks', 'Duration');
          expect($summary).to.contain(DifficultyLevelRecord.hard, 'Difficulty');

          // TODO: add proper image and file download testing. We could probably do it now that the buckets are being created on for tests.
          // expect($summary.find('img[alt="project cover image"]'))
          //   .to.have.attr('src')
          //   .match(coverFileRegex)
        });
        cy.get('[data-cy=tag-list]').should('contain', 'product').and('contain', 'exhibition');
        // cy.get('[data-cy=file-download-counter]').should(
        //   'contain',
        //   '1,234 downloads',
        // )

        cy.step('Breadcrumbs work');
        cy.get('[data-cy=breadcrumbsItem]').first().should('contain', 'Library');
        cy.get('[data-cy=breadcrumbsItem]').first().children().should('have.attr', 'href').and('equal', `/library`);

        cy.get('[data-cy=breadcrumbsItem]').eq(1).should('contain', item.category!.name);

        cy.get('[data-cy=breadcrumbsItem]').eq(2).should('contain', item.title);

        // cy.step('Download file button should redirect to sign in')
        // cy.get('div[data-tooltip-content="Login to download"]')
        //   .first()
        //   .click()
        //   .url()
        //   .should('include', 'sign-in')

        cy.step('All steps are shown');
        cy.visit(itemUrl);
        cy.get('[data-cy^=step_]').should('have.length.above', 1);

        cy.step('All step info is shown');
        cy.get('[data-cy=step_2]').within(($step) => {
          // const pic1Regex = /brick-12-1.jpg/
          // const pic3Regex = /brick-12.jpg/
          expect($step).to.contain('2', 'Step #');
          expect($step).to.contain('Explore the possibilities!', 'Title');
          expect($step).to.contain(`more for a partition or the wall`, 'Description');

          // Commented out until https://github.com/ONEARMY/community-platform/issues/3462
          //
          //   cy.step('Step image is updated on thumbnail click')
          //   cy.get('[data-cy="active-image"]')
          //     .should('have.attr', 'src')
          //     .and('match', pic1Regex)
          //   cy.get('[data-cy=thumbnail]:eq(2)').click()
          //   cy.get('[data-cy="active-image"]')
          //     .should('have.attr', 'src')
          //     .and('match', pic3Regex)
        });

        cy.step(`Comment functionality prompts user to login`);
        cy.get(`[data-cy="comments-login-prompt"]`).should('be.visible');

        cy.step('Existing comments and replies are shown');
        cy.get('[data-cy=comment-text]').contains('First comment');
        cy.get('[data-cy=show-replies]').first().click();
        cy.get('[data-cy="ReplyItem"]').contains('First Reply');

        cy.step('Video embed exists');
        cy.get('[data-testid="VideoPlayer"]').within(() => {
          cy.get('youtube-video').should('have.attr', 'src').and('include', 'youtube');
        });
        // This fails in firefox due to cross security, simply check url
        // .should(iframe => expect(iframe.contents().find('video')).to.visible)

        cy.step('Project should appear on users profile');
        cy.get('[data-cy=Username]').first().click();
        cy.get('[data-testid="library-contributions"]').within(() => {
          cy.contains(item.title);
        });
      });
    });
  });

  describe('[Useful votes]', () => {
    const projectUrl = `/library/${library[0].slug}`;

    it('[Logged-out visitor is asked to log in to mark a project as useful]', () => {
      cy.visit(projectUrl);
      cy.clickUsefulLoggedOut();
      cy.expectLoginWithReturnTo(projectUrl);
    });

    it('[Member marks a project as useful]', () => {
      cy.signIn(member.email, member.password);
      cy.visitWithUsefulVote(projectUrl);

      cy.usefulCount().then((count) => {
        cy.step('Marking it as useful adds one to the count');
        cy.clickUseful();
        cy.contains('button', 'Marked as useful');
        cy.expectUsefulCount(count + 1);

        cy.step('The vote is still there on the next visit');
        cy.visitWithUsefulVote(projectUrl);
        cy.contains('button', 'Marked as useful');
        cy.expectUsefulCount(count + 1);

        cy.step('Clicking again takes it back');
        cy.clickUseful();
        cy.contains('button', 'Mark as useful');
        cy.expectUsefulCount(count);

        cy.step('The vote is still gone on the next visit');
        cy.visitWithUsefulVote(projectUrl);
        cy.contains('button', 'Mark as useful');
        cy.expectUsefulCount(count);
      });
    });
  });

  describe('[Fail to find a project]', () => {
    const notFoundUrl = `/library/this-project-does-not-exist`;

    it('[Redirects to search]', () => {
      cy.visit(notFoundUrl);
      cy.get('[data-test="NotFound: Heading"').should('be.visible');
    });
  });
});

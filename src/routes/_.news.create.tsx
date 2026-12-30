import type { MiddlewareFunction } from 'react-router';
import { UserAction } from 'src/common/UserAction';
import { requireAnyRole } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { ForbiddenPage } from 'src/pages/Forbidden/labels';
import { NewsForm } from 'src/pages/News/NewsForm';
import { newsEditorRoles } from 'src/utils/permissions';
import { Box } from 'theme-ui';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireAnyRole(newsEditorRoles, ForbiddenPage.NEWS_CREATE),
];

export default function Index() {
  return (
    <UserAction
      incompleteProfile={
        <Box
          data-cy="incomplete-profile-message"
          sx={{
            alignSelf: 'center',
            paddingTop: 5,
          }}
        >
          Complete your profile to add news
        </Box>
      }
      loggedIn={
        <NewsForm data-testid="news-create-form" formAction="create" formData={null} id={null} />
      }
      loggedOut={<></>}
    />
  );
}

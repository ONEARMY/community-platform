import type { MiddlewareFunction } from 'react-router';
import { redirect } from 'react-router';
import { UserAction } from 'src/common/UserAction';
import { sessionContext } from 'src/context';
import { sessionMiddleware } from 'src/middleware/session.server';
import { ForbiddenPage } from 'src/pages/Forbidden/labels';
import ResearchForm from 'src/pages/Research/Content/Common/ResearchForm';
import { researchPageLabels } from 'src/pages/Research/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { redirectServiceServer } from 'src/services/redirectService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { canCreateResearch } from 'src/utils/permissions';
import { Box } from 'theme-ui';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  async ({ request, context }) => {
    const session = context.get(sessionContext);

    if (!session) {
      throw redirectServiceServer.redirectSignIn(new URL(request.url).pathname, new Headers());
    }

    const { client } = createSupabaseServerClient(request);
    const createResearchRoles = await new TenantSettingsService(client).getCreateResearchRoles();

    if (
      !canCreateResearch(
        { id: session.profileId, username: session.username, roles: session.roles },
        createResearchRoles,
      )
    ) {
      throw redirect('/forbidden?page=' + encodeURIComponent(ForbiddenPage.RESEARCH_CREATE));
    }
  },
];

export default function Index() {
  return (
    <UserAction
      incompleteProfile={
        <Box data-cy="incomplete-profile-message" sx={{ alignSelf: 'center', paddingTop: 5 }}>
          {researchPageLabels.incompleteProfile}
        </Box>
      }
      loggedIn={<ResearchForm formData={null} id={null} research={null} />}
      loggedOut={<></>}
    />
  );
}

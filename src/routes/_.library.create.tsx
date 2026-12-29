import { data, type LoaderFunctionArgs } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import { UserAction } from 'src/common/UserAction';
import { LibraryForm } from 'src/pages/Library/Content/Common/LibraryForm';
import { listing } from 'src/pages/Library/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { redirectServiceServer } from 'src/services/redirectService.server';
import { Box } from 'theme-ui';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);

  const claims = await client.auth.getClaims();

  if (!claims.data?.claims) {
    return redirectServiceServer.redirectSignIn('/library/create', headers);
  }

  return data({}, { headers });
}

export default function Index() {
  return (
    <ClientOnly>
      {() => (
        <UserAction
          incompleteProfile={
            <Box data-cy="incomplete-profile-message" sx={{ alignSelf: 'center', paddingTop: 5 }}>
              {listing.incompleteProfile}
            </Box>
          }
          loggedIn={<LibraryForm formData={null} id={null} />}
          loggedOut={<></>}
        />
      )}
    </ClientOnly>
  );
}

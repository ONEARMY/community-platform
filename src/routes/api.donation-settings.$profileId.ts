import type { LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ImageServiceServer } from 'src/services/imageService.server';

export async function loader({ request, params }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    const donationSettingsResult = await client.from('tenant_settings').select('donation_settings');
    const data = donationSettingsResult.data?.at(0);

    const donationSettings = {
      spaceName: '',
      campaignId: data?.donation_settings?.defaultCampaignId,
      description: data?.donation_settings?.defaultDescription,
      imageUrl: data?.donation_settings?.defaultImageUrl,
    };

    if (params.profileId && params.profileId !== 'default') {
      try {
        const profileResult = await client
          .from('profiles')
          .select('cover_images,donations_enabled,...identities!inner(display_name)')
          .eq('id', Number(params.profileId))
          .single();

        if (profileResult.data?.donations_enabled) {
          donationSettings.spaceName = profileResult.data.display_name;
          donationSettings.campaignId = `${process.env.TENANT_ID}-${params.profileId}`;
          donationSettings.description = data?.donation_settings?.spaceDescription;

          if (profileResult.data.cover_images?.at(0)) {
            donationSettings.imageUrl = new ImageServiceServer(client).getPublicUrl(
              profileResult.data.cover_images[0],
            )?.publicUrl;
          }
        }
      } catch (error) {
        logger.error('Error fetching profile donation settings:', error);
      }
    }

    return Response.json(donationSettings, { headers, status: 200 });
  } catch (error) {
    logger.error('Error fetching donation settings:', error);
    return Response.json({}, { headers, status: 500 });
  }
}

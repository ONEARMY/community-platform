import { Button, ImageGallery } from 'oa-components';
import type { ResearchItem, ResearchUpdate as ResearchUpdateModel } from 'oa-shared';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import { DownloadWrapper } from 'src/common/DownloadWrapper';
import CollapsableCommentSection from 'src/pages/common/Comments/CollapsableCommentSection';
import { contentLabels } from 'src/pages/common/labels';
import { formatImagesForGallery } from 'src/utils/formatImageListForGallery';
import { Box, Card, Flex, Heading, Text } from 'theme-ui';
import { DisplayDate } from '@/components/ui/display-date';
import { LinkifyText } from '@/components/ui/linkify-text';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Username } from '@/components/ui/username';
import { VideoPlayer } from '@/components/ui/video-player';
import { ResearchLinkToUpdate } from './ResearchLinkToUpdate';

interface IProps {
  research: ResearchItem;
  update: ResearchUpdateModel;
  updateIndex: number;
  isEditable: boolean;
  slug: string;
}

const ResearchUpdate = (props: IProps) => {
  const { research, update, updateIndex, isEditable, slug } = props;

  const displayNumber = updateIndex + 1;

  const authorIds = useMemo(() => {
    const ids: number[] = [];

    if (research.author) {
      ids.push(research.author.id);
    }

    for (const collaborator of research.collaborators) {
      if (collaborator) {
        ids.push(collaborator.id);
      }
    }
    return ids;
  }, [research.author, research.collaborators]);

  return (
    <Flex
      sx={{
        flexDirection: 'column',
        border: update.isDraft ? '2px dashed grey' : '',
        borderRadius: 2,
        padding: update.isDraft ? 2 : 0,
        gap: 2,
      }}
    >
      {update.isDraft && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                sx={{ alignSelf: 'flex-start', backgroundColor: 'softblue' }}
                variant="subtle"
                small
              />
            }
            data-cy="DraftUpdateLabel"
          >
            Draft update
          </TooltipTrigger>
          <TooltipContent>Only you and other collaborators can see this</TooltipContent>
        </Tooltip>
      )}

      <Flex
        data-testid={`ResearchUpdate: ${update.id}`}
        data-cy={`ResearchUpdate: ${update.id}`}
        id={`update_${update.id}`}
        sx={{
          flexDirection: ['column', 'column', 'row'],
          gap: [2, 4],
          scrollMarginTop: 2,
        }}
      >
        <Flex
          sx={{
            alignItems: 'center',
            flexDirection: ['row', 'row', 'column'],
            gap: [2, 4],
          }}
        >
          <Card sx={{ padding: [2, 3, 4], marginLeft: [2, 0] }}>
            <Heading sx={{ textAlign: 'center' }}>{displayNumber}</Heading>
          </Card>

          <ResearchLinkToUpdate research={research} update={update} />
        </Flex>

        <Flex
          sx={{
            width: '100%',
            flexDirection: 'column',
            flex: 9,
            overflow: 'hidden',
          }}
        >
          <Card variant="responsive">
            <Flex sx={{ flexDirection: 'column', padding: [2, 4], gap: 2 }}>
              <Flex
                sx={{
                  flexDirection: 'row',
                  gap: 2,
                  justifyContent: 'space-between',
                }}
              >
                <Heading as="h2">{update.title}</Heading>

                {isEditable && (
                  <Link to={'/research/' + slug + '/edit-update/' + update.id}>
                    <Button type="button" variant="primary" data-cy="edit-update">
                      {contentLabels.edit}
                    </Button>
                  </Link>
                )}
              </Flex>

              <Flex sx={{ flexDirection: ['row'], alignItems: 'center', gap: 2 }}>
                {update.author && (
                  <Box data-testid="collaborator/creator">
                    <Username user={update.author} showAvatar />
                  </Box>
                )}

                <Text variant="auxiliary">
                  <DisplayDate
                    createdAt={update.createdAt}
                    publishedAt={update.publishedAt}
                    modifiedAt={update.modifiedAt}
                    publishedAction="Published"
                  />
                </Text>
              </Flex>
            </Flex>

            <Flex sx={{ padding: 4, paddingBottom: 4, paddingTop: 2 }}>
              <Text variant="paragraph" color="grey" sx={{ whiteSpace: 'pre-line' }}>
                <LinkifyText>{update.description}</LinkifyText>
              </Text>
            </Flex>

            <Box sx={{ width: '100%' }}>
              {update.videoUrl && (
                <ClientOnly fallback={<></>}>
                  {() => <VideoPlayer videoUrl={update.videoUrl!} />}
                </ClientOnly>
              )}
              {update.images && (
                <ImageGallery
                  images={formatImagesForGallery(update.images) as any}
                  allowPortrait={true}
                />
              )}
            </Box>
            <Flex className="file-container" sx={{ flexDirection: 'column', px: 4, mt: 3 }}>
              <DownloadWrapper
                contentType="research"
                author={research.author}
                fileDownloadCount={update.fileDownloadCount}
                fileLink={
                  update.hasFileLink
                    ? `/api/documents/research_update/${update.id}/link`
                    : undefined
                }
                files={update.files?.map((x) => ({
                  id: x.id,
                  name: x.name,
                  size: x.size,
                  url: `/api/documents/research_update/${update.id}/${x.id}`,
                }))}
              />
            </Flex>
            {!update.isDraft && (
              <ClientOnly fallback={<></>}>
                {() => (
                  <CollapsableCommentSection
                    authors={authorIds}
                    open={false}
                    total={update.commentCount}
                    researchUpdate={update}
                  />
                )}
              </ClientOnly>
            )}
          </Card>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default ResearchUpdate;

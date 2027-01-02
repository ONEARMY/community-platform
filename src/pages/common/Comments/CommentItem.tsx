import { format } from 'date-fns';
import { EllipsisVerticalIcon } from 'lucide-react';
import { observer } from 'mobx-react';
import type { Comment, DiscussionContentType } from 'oa-shared';
import { UserRole } from 'oa-shared';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import CheckmarkEmptyIcon from 'src/assets/icons/checkmark-empty.svg?react';
import CheckmarkSuccessIcon from 'src/assets/icons/checkmark-success.svg?react';
import { Button } from 'src/components/ui/button';
import { ButtonShowReplies } from 'src/components/ui/button-show-replies';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'src/components/ui/dropdown-menu';
import { UsefulButtonLite } from 'src/components/ui/useful-button-lite';
import { commentLabels } from 'src/pages/common/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { useSubscription } from 'src/stores/Subscription/useSubscription';
import { useUsefulVote } from 'src/stores/UsefulVote/useUsefulVote';
import { Card, Flex } from 'theme-ui';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import CopyLinkIcon from '@/components/ui/icons/copy-link.svg?react';
import DeleteIcon from '@/components/ui/icons/delete.svg?react';
import EditIcon from '@/components/ui/icons/edit.svg?react';
import ThunderboltIcon from '@/components/ui/icons/thunderbolt.svg?react';
import ThunderboltGreyIcon from '@/components/ui/icons/thunderbolt-grey.svg?react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { CommentDisplay } from './CommentDisplay';
import { CommentReply } from './CommentReply';
import { CreateComment } from './CreateComment';
import { EditCommentDialog } from './EditCommentDialog';
import { useAcceptedAnswer } from './hooks/useAcceptedAnswer';
import { useCopyCommentLink } from './useCopyCommentLink';

const FOLLOWING_REPLIES = 'Following replies';

export interface ICommentItemProps {
  comment: Comment;
  onEdit: (id: number, comment: string) => Promise<Response>;
  onDelete: (id: number) => void;
  onReply: (reply: string) => void;
  onEditReply: (id: number, reply: string) => Promise<Response>;
  onDeleteReply: (id: number) => void;
  updateUsefulCount?: (id: number, newVoteCount: number) => void;
  sourceType: DiscussionContentType;
}

interface IAcceptedAnswerLabelProps {
  acceptedDate?: Date;
}

export const CommentItem = observer((props: ICommentItemProps) => {
  const {
    comment,
    onEdit,
    onDelete,
    onReply,
    onEditReply,
    onDeleteReply,
    updateUsefulCount,
    sourceType,
  } = props;
  const commentRef = useRef<HTMLDivElement>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReplies, setShowReplies] = useState(
    () => !!comment.replies?.some((x) => x.highlighted),
  );
  const { profile } = useProfileStore();
  const navigate = useNavigate();
  const {
    hasVoted,
    usefulCount,
    toggle: toggleVote,
  } = useUsefulVote('comments', comment.id, comment.voteCount ?? 0);
  const { isSubscribed: isFollowingReplies, toggle: toggleFollowReplies } = useSubscription(
    'comments',
    comment.id,
  );

  const isEditable = useMemo(() => {
    return (
      profile?.username === comment.createdBy?.username || profile?.roles?.includes(UserRole.ADMIN)
    );
  }, [profile]);

  const acceptedAnswer = useAcceptedAnswer(comment.id);

  // Update parent component with new vote count when it changes
  useEffect(() => {
    updateUsefulCount?.(comment.id, usefulCount);
  }, [usefulCount, comment.id, updateUsefulCount]);

  useEffect(() => {
    if (comment.highlighted) {
      commentRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [comment.highlighted]);

  const copyCommentLink = useCopyCommentLink(comment);

  return (
    <Flex
      id={`comment:${comment.id}`}
      data-cy={isEditable ? `OwnCommentItem` : 'CommentItem'}
      sx={{ flexDirection: 'column' }}
    >
      <Card
        sx={{
          flexDirection: 'column',
          padding: 3,
          overflow: 'inherit',
          border: acceptedAnswer?.isAccepted ? '2px solid' : 'none',
          borderColor: acceptedAnswer?.isAccepted ? 'green' : undefined,
        }}
        ref={commentRef as any}
        variant="borderless"
      >
        <CommentDisplay
          comment={comment}
          menuActions={
            <>
              {!!profile && isFollowingReplies && (
                <Flex sx={{ display: ['none', 'inline'] }}>
                  <Tooltip>
                    <TooltipTrigger
                      render={<span role="img" aria-label={FOLLOWING_REPLIES} tabIndex={0} />}
                      data-cy="follow-icon"
                      data-testid="follow-icon"
                      className="inline-flex items-center"
                    >
                      <ThunderboltIcon className="size-icon" aria-hidden="true" />
                    </TooltipTrigger>
                    <TooltipContent>{FOLLOWING_REPLIES}</TooltipContent>
                  </Tooltip>
                </Flex>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      data-cy="CommentItem: actions button"
                    />
                  }
                >
                  <EllipsisVerticalIcon aria-hidden="true" className="size-3" />
                  <span className="sr-only">{commentLabels.showActions}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="min-w-40">
                  <DropdownMenuItem
                    data-testid={profile ? 'follow-button' : 'follow-redirect'}
                    data-cy={profile ? 'follow-button' : 'follow-redirect'}
                    onClick={() =>
                      profile
                        ? toggleFollowReplies()
                        : navigate('/sign-in?returnUrl=' + encodeURIComponent(location.pathname))
                    }
                  >
                    {isFollowingReplies ? (
                      <ThunderboltIcon aria-hidden="true" className="size-4" />
                    ) : (
                      <ThunderboltGreyIcon aria-hidden="true" className="size-4" />
                    )}
                    {isFollowingReplies ? 'Unfollow replies' : 'Follow replies'}
                  </DropdownMenuItem>
                  {isEditable && (
                    <DropdownMenuItem
                      data-cy="CommentItem: edit button"
                      onClick={() => setShowEditModal(true)}
                    >
                      <EditIcon aria-hidden="true" className="size-4" />
                      {commentLabels.edit}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    data-cy="CommentItem: copy link button"
                    onClick={copyCommentLink}
                  >
                    <CopyLinkIcon aria-hidden="true" className="size-4" />
                    {commentLabels.copyLink}
                  </DropdownMenuItem>
                  {isEditable && (
                    <DropdownMenuItem
                      data-cy="CommentItem: delete button"
                      onClick={() => setShowDeleteModal(true)}
                    >
                      <DeleteIcon aria-hidden="true" className="size-4" />
                      {commentLabels.delete}
                    </DropdownMenuItem>
                  )}
                  {acceptedAnswer?.canMarkAsAccepted && (
                    <DropdownMenuItem
                      data-cy="CommentItem: mark-as-accepted button"
                      onClick={acceptedAnswer.onAccept}
                      disabled={acceptedAnswer.isLoading}
                    >
                      {acceptedAnswer.isAccepted
                        ? 'Unmark as accepted answer'
                        : 'Mark as accepted answer'}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          }
          footerActions={
            <>
              {acceptedAnswer?.isAccepted && (
                <AcceptedAnswerLabel acceptedDate={acceptedAnswer.acceptedDate} />
              )}
              {!acceptedAnswer?.hasAcceptedAnswer && acceptedAnswer?.canMarkAsAccepted && (
                <AcceptAnswerButton onAccept={acceptedAnswer.onAccept} />
              )}
              <UsefulButtonLite
                onUsefulClick={async () => await toggleVote()}
                hasUserVotedUseful={hasVoted}
                votedUsefulCount={usefulCount}
                isLoggedIn={!!profile}
              />
            </>
          }
        />

        <Flex
          sx={{
            alignItems: 'stretch',
            flexDirection: 'column',
            flex: 1,
            gap: 4,
            marginTop: 3,
          }}
        >
          {showReplies && (
            <>
              {comment.replies?.map((x) => (
                <CommentReply
                  key={x.id}
                  comment={x}
                  onEdit={async (id: number, comment: string) => {
                    return await onEditReply(id, comment);
                  }}
                  onDelete={(id: number) => onDeleteReply(id)}
                />
              ))}

              <CreateComment
                onSubmit={(comment) => onReply(comment)}
                sourceType={sourceType}
                isReply
              />
            </>
          )}
          <ButtonShowReplies
            isShowReplies={showReplies}
            replies={(comment.replies || []) as any}
            setIsShowReplies={() => setShowReplies(!showReplies)}
          />
        </Flex>
      </Card>

      <EditCommentDialog
        isOpen={showEditModal}
        comment={comment.comment}
        onClose={() => setShowEditModal(false)}
        onSubmit={(commentText) => onEdit(comment.id, commentText)}
      />

      <ConfirmModal
        isOpen={showDeleteModal}
        message={commentLabels.deleteConfirm}
        confirmButtonText={commentLabels.delete}
        handleCancel={() => setShowDeleteModal(false)}
        handleConfirm={async () => {
          onDelete(comment.id);
          setShowDeleteModal(false);
        }}
        confirmVariant="destructive"
      />
    </Flex>
  );
});

const AcceptedAnswerLabel = ({ acceptedDate }: IAcceptedAnswerLabelProps) => {
  const label = (
    <Flex
      as="span"
      sx={{
        fontSize: '12px',
        color: '#095A4F',
        alignItems: 'center',
        gap: 1,
        padding: 1,
        borderRadius: 1,
        backgroundColor: '#00C3A933',
      }}
    >
      <CheckmarkSuccessIcon width={20} height={20} aria-hidden="true" />
      Accepted answer
    </Flex>
  );

  if (!acceptedDate) {
    return label;
  }

  return (
    <Tooltip>
      <TooltipTrigger render={<span tabIndex={0} />} className="inline-flex">
        {label}
      </TooltipTrigger>
      <TooltipContent>
        Author accepted this answer on {format(new Date(acceptedDate), 'd MMM yyyy')}
      </TooltipContent>
    </Tooltip>
  );
};

const AcceptAnswerButton = ({ onAccept }: { onAccept: () => Promise<void> }) => {
  return (
    <Button onClick={onAccept} variant="ghost" size="xs">
      <CheckmarkEmptyIcon className="size-4" aria-hidden="true" />
      Accept answer
    </Button>
  );
};

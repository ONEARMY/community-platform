import { observer } from 'mobx-react';
import type { DiscussionContentType, Reply } from 'oa-shared';
import { Comment } from 'oa-shared';
import type { Dispatch, SetStateAction } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { CommentsTitle } from 'src/components/ui/comments-title';
import { FollowButton } from 'src/components/ui/follow-button';
import { logger } from 'src/logger';
import { commentService } from 'src/services/commentService';
import { subscribersService } from 'src/services/subscribersService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { useSubscription } from 'src/stores/Subscription/useSubscription';
import { Box, Flex } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { AuthorsContext } from './AuthorsContext';
import { CommentItem } from './CommentItem';
import { CommentSort } from './CommentSort';
import { CommentSortOption, CommentSortOptions } from './CommentSortOptions';
import { CreateComment } from './CreateComment';

export interface CommentSectionLabels {
  title?: string;
  createButtonLabel?: string;
  createPlaceholder?: string;
  logInPrompt?: string;
  incompleteProfilePrompt?: string;
}

interface IProps {
  authors: number[];
  sourceId: number;
  sourceType: DiscussionContentType;
  setSubscribersCount?: Dispatch<SetStateAction<number>>;
  pinnedCommentId?: number;
  defaultSortBy?: CommentSortOption;
  labels?: CommentSectionLabels;
  onLoaded?: () => void;
}
const commentPageSize = 10;
const minCommentsToSort = 2;

export const CommentSection = observer((props: IProps) => {
  const { authors, sourceId, sourceType, pinnedCommentId, defaultSortBy, labels, onLoaded } = props;

  const [comments, setComments] = useState<Comment[]>([]);
  const [commentLimit, setCommentLimit] = useState<number>(commentPageSize);
  const [sortBy, setSortBy] = useState<CommentSortOption>(
    defaultSortBy ?? CommentSortOption.Oldest,
  );
  const { isSubscribed, toggle: toggleFollowReplies } = useSubscription(sourceType, sourceId);
  const { profile } = useProfileStore();
  const location = useLocation();

  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  const displayedComments = useMemo(() => {
    const sortFn = CommentSortOptions.getSortFn(sortBy);
    const sorted = [...comments].sort(sortFn);

    if (pinnedCommentId) {
      const pinnedIndex = sorted.findIndex((x) => x.id === pinnedCommentId);
      if (pinnedIndex > 0) {
        sorted.unshift(...sorted.splice(pinnedIndex, 1));
      }
    }

    return sorted.slice(0, commentLimit);
  }, [comments, commentLimit, sortBy, pinnedCommentId]);

  const remainingCommentsCount = useMemo(() => {
    return Math.max(0, comments.length - commentLimit);
  }, [comments.length, commentLimit]);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const comments = await commentService.getComments(sourceType, sourceId);
        const highlightedCommentId = location.hash?.startsWith('#comment:')
          ? location.hash.replace('#comment:', '')
          : null;

        if (highlightedCommentId) {
          const highlightedComment = comments.find((x) => x.id === +highlightedCommentId);
          if (highlightedComment) {
            highlightedComment.highlighted = true;
          } else {
            // find in replies and set highlighted
            const highlightedReply = comments
              .flatMap((x) => x.replies)
              .find((x) => x?.id === +highlightedCommentId);

            if (highlightedReply) {
              highlightedReply.highlighted = true;
            }
          }

          // ensure highlighted comment is visible
          const index = comments.findIndex(
            (x) => x.highlighted || x.replies?.some((y) => y.highlighted),
          );

          if (index > 5) {
            setCommentLimit(index + 1);
          }
        }

        setComments(comments || []);
      } catch (err) {
        logger.error(err);
      } finally {
        onLoadedRef.current?.();
      }
    };

    fetchComments();
  }, [sourceId, location?.hash]);

  useEffect(() => {
    if (location.hash && location.hash === '#discussion') {
      const el = document.getElementById('discussion');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const postComment = async (comment: string) => {
    try {
      const result = await commentService.postComment(sourceId, comment, sourceType);

      if (result.status === 201) {
        const newComment = new Comment(await result.json());
        subscribersService.add(newComment.sourceType, Number(newComment.sourceId));

        setComments((comments) => [...comments, newComment]);
      }
      return result;
    } catch (err) {
      logger.error(err);
      return err;
    }
  };

  const editComment = async (id: number, comment: string) => {
    try {
      const result = await commentService.editComment(sourceId, id, comment);
      const now = new Date();

      if (result.status === 204) {
        setComments((comments) =>
          comments.map((x) => {
            if (x.id === id) {
              x.comment = comment;
              x.modifiedAt = now;
            }
            return x;
          }),
        );
      }
      return result;
    } catch (err) {
      logger.error(err);
      return err;
    }
  };

  const deleteComment = async (id: number) => {
    try {
      const result = await commentService.deleteComment(sourceId, id);

      if (result.status === 204) {
        setComments((comments) =>
          comments.map((x) => {
            if (x.id === id) {
              x.deleted = true;
            }
            return x;
          }),
        );
      }
      return result;
    } catch (err) {
      logger.error(err);
    }
  };

  const postReply = async (id: number, reply: string) => {
    try {
      const result = await commentService.postComment(sourceId, reply, sourceType, id);

      if (result.status === 201) {
        const newReply = new Comment(await result.json()) as Reply;

        setComments((comments) =>
          comments.map((comment) => {
            if (comment.id === id) {
              comment.replies = [...(comment.replies || []), newReply];
            }
            return comment;
          }),
        );
      }
      return result;
    } catch (err) {
      logger.error(err);
    }
  };

  const editReply = async (id: number, replyText: string, parentId: number) => {
    try {
      const result = await commentService.editComment(sourceId, id, replyText);
      const now = new Date();

      if (result.status === 204) {
        setComments((comments) =>
          comments.map((comment) => {
            if (comment.id === parentId) {
              comment.replies = comment.replies?.map((reply) => {
                if (reply.id === id) {
                  reply.comment = replyText;
                  reply.modifiedAt = now;
                }
                return reply;
              });
            }
            return comment;
          }),
        );
      }
      return result;
    } catch (err) {
      logger.error(err);
      return err;
    }
  };

  const deleteReply = async (id: number, parentId: number) => {
    try {
      const result = await commentService.deleteComment(sourceId, id);

      if (result.status === 204) {
        setComments((comments) =>
          comments.map((comment) => {
            if (comment.id === parentId) {
              comment.replies = comment.replies?.map((reply) => {
                if (reply.id === id) {
                  reply.deleted = true;
                }
                return reply;
              });
            }
            return comment;
          }),
        );
      }
      return result;
    } catch (err) {
      logger.error(err);
      return err;
    }
  };

  const updateVoteCount = useCallback((id: number, newVoteCount: number) => {
    setComments((comments) =>
      comments.map((comment) => {
        if (comment.id === id) {
          comment.voteCount = newVoteCount;
        }
        return comment;
      }),
    );
  }, []);

  return (
    <AuthorsContext.Provider value={{ authors }}>
      <Flex sx={{ flexDirection: 'column', gap: 2 }} id="discussion">
        <Flex
          sx={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 2,
            containerType: 'inline-size',
          }}
        >
          <Flex
            sx={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1,
              justifyContent: 'space-between',
              flex: '1 1 auto',
            }}
          >
            <CommentsTitle comments={comments} noun={labels?.title} />

            <FollowButton
              isFollowing={isSubscribed}
              isLoggedIn={!!profile}
              labelFollow="Follow comments"
              labelUnfollow="Following comments"
              onFollowClick={toggleFollowReplies}
            />
          </Flex>
          {comments.length >= minCommentsToSort && (
            <CommentSort sortBy={sortBy} onSortChange={setSortBy} />
          )}
        </Flex>
        {displayedComments.map((comment) => (
          <Box key={comment.id}>
            <CommentItem
              comment={comment}
              onEdit={editComment}
              onDelete={deleteComment}
              onReply={(reply) => postReply(comment.id, reply)}
              onEditReply={(id, reply) => editReply(id, reply, comment.id)}
              onDeleteReply={(id) => deleteReply(id, comment.id)}
              updateUsefulCount={updateVoteCount}
              sourceType={sourceType}
            />
          </Box>
        ))}

        {remainingCommentsCount > 0 && (
          <Flex>
            <Button
              type="button"
              variant="outline"
              size="lg"
              data-cy="show-more-comments"
              onClick={() => setCommentLimit((prev) => prev + commentPageSize)}
              className="mx-auto"
            >
              show {remainingCommentsCount} more comment{remainingCommentsCount === 1 ? '' : 's'}
            </Button>
          </Flex>
        )}

        <CreateComment
          onSubmit={postComment}
          sourceType={sourceType}
          buttonLabel={labels?.createButtonLabel}
          placeholder={labels?.createPlaceholder}
          logInPrompt={labels?.logInPrompt}
          incompleteProfilePrompt={labels?.incompleteProfilePrompt}
        />
      </Flex>
    </AuthorsContext.Provider>
  );
});

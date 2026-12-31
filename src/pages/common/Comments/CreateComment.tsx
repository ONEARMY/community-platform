import { observer } from 'mobx-react';
import { Button } from 'oa-components';
import type { DiscussionContentType } from 'oa-shared';
import type { ChangeEvent } from 'react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { UserAction } from 'src/common/UserAction';
import { MAX_COMMENT_LENGTH } from 'src/constants';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import type { ThemeUIStyleObject } from 'theme-ui';
import { Box, Flex, Text, Textarea } from 'theme-ui';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { MemberBadge } from '@/components/ui/member-badge';
import { useReturnPath } from '@/hooks/use-return-path';

import './CreateComment.css';

const LEAVE_COMMENT = 'Leave a comment';

const GREETING = 'Hi there!';

interface IProps {
  onSubmit: (value: string) => void;
  sourceType: DiscussionContentType;
  isLoading?: boolean;
  isReply?: boolean;
  placeholder?: string;
  buttonLabel?: string;
  logInPrompt?: string;
  incompleteProfilePrompt?: string;
  sx?: ThemeUIStyleObject | undefined;
}

export const CreateComment = observer((props: IProps) => {
  const { onSubmit, isLoading, isReply, sx } = props;
  const placeholder = (!isReply && props.placeholder) || 'Leave your questions or feedback';
  const buttonLabel = isReply ? 'Leave a reply' : props.buttonLabel || LEAVE_COMMENT;
  const logInPrompt = (!isReply && props.logInPrompt) || 'Log in to leave a comment';
  const incompleteProfilePrompt =
    (!isReply && props.incompleteProfilePrompt) || 'Complete your profile to leave a comment';

  const [comment, setComment] = useState<string>('');
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const { profile, profileTypes } = useProfileStore();

  const profileType = useMemo(() => {
    if (profile?.type) {
      return profile.type;
    }

    return profileTypes?.find((x) => !x.isSpace);
  }, [profile, profileTypes]);

  const commentIsActive = comment.length > 0 || isFocused;

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    (event.target.parentNode! as HTMLDivElement).dataset.replicatedValue = event.target.value;
    setComment(event.target.value);
  };

  return (
    <Flex
      sx={{
        alignItems: 'stretch',
        background: 'softblue',
        borderRadius: 2,
        flexDirection: 'column',
        ...sx,
      }}
    >
      <Flex sx={{ flexDirection: 'column' }}>
        <Flex data-target="create-comment-container" sx={{ gap: 2, padding: isReply ? 2 : 0 }}>
          <Box
            sx={{
              lineHeight: 0,
              display: ['none', 'block'],
              flexShrink: 0,
            }}
          >
            {profile?.photo?.publicUrl ? (
              <Avatar className="size-10">
                <AvatarImage
                  src={profile.photo.publicUrl}
                  alt={`Avatar of ${profile.displayName || 'comment author'}`}
                />
              </Avatar>
            ) : (
              <MemberBadge profileType={profileType} />
            )}
          </Box>
          <Box
            sx={{
              display: 'block',
              background: 'white',
              flex: 1,
              marginLeft: [0, 3],
              borderRadius: 1,
              position: 'relative',
              width: 'min-content',
              '&:before': {
                display: ['none', 'block'],
                content: '""',
                position: 'absolute',
                borderWidth: '1em 1em',
                borderStyle: 'solid',
                borderColor: 'transparent white transparent transparent',
                margin: '.5em -2em',
              },
            }}
          >
            <UserAction
              incompleteProfile={
                <IncompleteProfilePrompt isReply={isReply} label={incompleteProfilePrompt} />
              }
              loggedIn={
                <Flex sx={{ flexDirection: 'column' }}>
                  <Box className={`grow-wrap ${commentIsActive ? 'value-set' : ''}`}>
                    <Textarea
                      value={comment}
                      maxLength={MAX_COMMENT_LENGTH}
                      onChange={(event) => onChange(event)}
                      aria-label={LEAVE_COMMENT}
                      data-cy={isReply ? 'reply-form' : 'comments-form'}
                      placeholder={placeholder}
                      rows={1}
                      sx={{ padding: 2 }}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                    />
                  </Box>
                  <Text
                    sx={{
                      fontSize: 1,
                      display: commentIsActive ? 'flex' : 'none',
                      alignSelf: 'flex-end',
                      padding: 2,
                    }}
                  >
                    {comment.length}/{MAX_COMMENT_LENGTH}
                  </Text>
                </Flex>
              }
              loggedOut={<LoginPrompt isReply={isReply} label={logInPrompt} />}
            />
          </Box>

          <Flex
            sx={{
              alignSelf: 'flex-end',
              height: ['40px', '52px'],
              width: ['40px', 'auto'],
            }}
          >
            <Button
              data-cy={isReply ? 'reply-submit' : 'comment-submit'}
              disabled={!comment.trim() || isLoading}
              variant="primary"
              icon={isLoading ? undefined : 'contact'}
              onClick={() => {
                if (!isLoading) {
                  onSubmit(comment);
                  setComment('');
                }
              }}
              sx={{
                height: ['40px', '100%'],
                width: ['40px', 'auto'],
                padding: [0, 1],
                'div:first-of-type': {
                  display: ['flex', 'none'],
                },
              }}
            >
              <Text sx={{ display: ['none', 'block'] }}>{buttonLabel}</Text>
            </Button>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
});

const LoginPrompt = ({ isReply, label }: { isReply?: boolean; label: string }) => {
  const signInPath = useReturnPath('/sign-in');
  return (
    <Box sx={{ padding: [3, 4] }}>
      <Text data-cy="comments-login-prompt">
        {isReply ? 'Want to reply?' : GREETING}{' '}
        <Link
          to={signInPath}
          style={{
            textDecoration: 'underline',
            color: 'inherit',
          }}
        >
          {isReply ? 'Log in first' : label}
        </Link>
      </Text>
    </Box>
  );
};

const IncompleteProfilePrompt = ({ isReply, label }: { isReply?: boolean; label: string }) => {
  return (
    <Box sx={{ padding: [3, 4] }}>
      <Text data-cy="comments-incomplete-profile-prompt">
        {isReply ? 'Before replying,' : GREETING}{' '}
        <Link
          to="/settings/profile"
          style={{
            textDecoration: 'underline',
            color: 'inherit',
          }}
        >
          {isReply ? 'complete your profile' : label}
        </Link>
      </Text>
    </Box>
  );
};

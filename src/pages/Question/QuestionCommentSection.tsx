import { observer } from 'mobx-react';
import type { Question } from 'oa-shared';
import { Dispatch, SetStateAction, useState } from 'react';
import { hasAdminRights } from 'src/utils/helpers';
import { Card } from 'theme-ui';
import { CommentSection, type CommentSectionLabels } from '../common/Comments/CommentSection';
import { CommentSortOption } from '../common/Comments/CommentSortOptions';
import { QuestionCommentContext } from './QuestionCommentContext';

const answerLabels = {
  title: 'Answers',
  createButtonLabel: 'Add your answer',
  createPlaceholder: 'Leave your answer',
  logInPrompt: 'Log in to leave your answer',
  incompleteProfilePrompt: 'Complete your profile to leave your answer',
};

const ANSWER_LABELS: CommentSectionLabels = answerLabels;

interface IProps {
  question: Question;
  activeUser?: any;
  onAcceptAnswerChange?: (commentId?: number) => Promise<void>;
  setSubscribersCount?: Dispatch<SetStateAction<number>>;
}

export const QuestionCommentSection = observer(
  ({ question, activeUser, onAcceptAnswerChange, setSubscribersCount }: IProps) => {
    const [acceptedAnswerId, setAcceptedAnswerId] = useState(
      question.acceptedAnswerId || undefined,
    );
    const [acceptedAnswerDate, setAcceptedAnswerDate] = useState(
      question.acceptedAnswerDate || undefined,
    );
    const [isLoading, setIsLoading] = useState(false);

    const canMarkAsAccepted =
      !!activeUser && (activeUser.id === question.author?.id || hasAdminRights(activeUser));

    const handleAcceptAnswer = async (commentId: number) => {
      setIsLoading(true);
      try {
        const newAcceptedId = acceptedAnswerId === commentId ? undefined : commentId;
        setAcceptedAnswerId(newAcceptedId);
        setAcceptedAnswerDate(newAcceptedId ? new Date() : undefined);
        await onAcceptAnswerChange?.(newAcceptedId);
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <QuestionCommentContext.Provider
        value={{
          acceptedAnswerId,
          acceptedAnswerDate,
          canMarkAsAccepted,
          onAcceptAnswer: handleAcceptAnswer,
          isLoading,
        }}
      >
        <Card
          data-cy="comments-section"
          variant="responsive"
          sx={{
            background: 'softblue',
            borderTop: 0,
            padding: [3, 4],
            marginTop: [0, 2, 4],
            overflow: 'unset',
          }}
        >
          <CommentSection
            authors={question.author?.id ? [question.author.id] : []}
            setSubscribersCount={setSubscribersCount}
            sourceId={question.id}
            sourceType="questions"
            pinnedCommentId={acceptedAnswerId}
            defaultSortBy={CommentSortOption.MostUseful}
            labels={ANSWER_LABELS}
          />
        </Card>
      </QuestionCommentContext.Provider>
    );
  },
);

import type { TenantSettings } from 'oa-shared';
import { Column, Container, Img, Link, Row, Section, Text } from 'react-email';
import { notificationActionLabels } from 'src/pages/common/labels';
import { Button } from './components/button';
import { Header } from './components/header';
import { Heading } from './components/heading';
import { Layout, notificationPreferencesUrl, urlAppend } from './Layout';
import type { EmailAuthor, NotificationEmailDetails } from './notification-email-context';

const textStyle = {
  color: '#686868',
  fontSize: '16px',
  lineHeight: '26px',
  whiteSpace: 'pre-line' as const,
  overflowWrap: 'anywhere' as const,
  margin: 0,
};

const cardStyle = {
  backgroundColor: '#f4f6f7',
  borderRadius: '12px',
  padding: '12px',
  marginBottom: '20px',
};

const labelStyle = {
  color: '#686868',
  fontSize: '14px',
  lineHeight: '20px',
  margin: 0,
};

const titleStyle = {
  color: '#27272c',
  fontSize: '18px',
  fontWeight: 'bold',
  lineHeight: '24px',
  overflowWrap: 'anywhere' as const,
  margin: '2px 0',
};

const typeLabels = { library: 'Library', research: 'Research', question: 'Question', news: 'News' };

interface IProps {
  details: NotificationEmailDetails;
  settings: TenantSettings;
  userCode: string;
  subscriptionCode: string;
}

const excerpt = (body: string) => (body.length > 320 ? `${body.slice(0, 320).trimEnd()}…` : body);

function ContentCard({ context }: { context: NotificationEmailDetails['context'] }) {
  return (
    <Section style={cardStyle}>
      <Row>
        {context.cover && (
          <Column style={{ width: '80px', paddingRight: '12px', verticalAlign: 'top' }}>
            <Img
              src={context.cover}
              alt=""
              width="72"
              height="72"
              style={{ objectFit: 'cover', borderRadius: '10px', border: '1px solid #27272c' }}
            />
          </Column>
        )}
        <Column style={{ verticalAlign: 'middle' }}>
          <Text style={labelStyle}>{typeLabels[context.kind]}</Text>
          <Text style={titleStyle}>{context.title}</Text>
          <Text style={labelStyle}>
            {context.kind === 'question' ? 'asked by' : 'by'} {context.author.name}
          </Text>
          {context.posted && <Text style={labelStyle}>Posted {context.posted}</Text>}
        </Column>
      </Row>
      {context.update && (
        <Section style={{ borderTop: '1px solid #d4d4d4', marginTop: '12px', paddingTop: '12px' }}>
          {context.action === 'update' && context.update.image && (
            <Img
              src={context.update.image}
              alt=""
              width="100%"
              style={{ maxWidth: '100%', borderRadius: '8px', marginBottom: '10px' }}
            />
          )}
          {context.update.number != null && context.update.total != null && (
            <Text style={labelStyle}>
              Update {context.update.number} of {context.update.total}
            </Text>
          )}
          <Text style={titleStyle}>{context.update.title}</Text>
        </Section>
      )}
    </Section>
  );
}

function AuthorAvatar({ author }: { author: EmailAuthor }) {
  if (author.avatar) {
    return (
      <Img
        src={author.avatar}
        alt=""
        width="36"
        height="36"
        style={{ borderRadius: '50%', border: '1px solid #27272c', objectFit: 'cover' }}
      />
    );
  }
  return (
    <Text
      style={{
        backgroundColor: '#e2edf7',
        borderRadius: '50%',
        color: '#27272c',
        fontWeight: 'bold',
        fontSize: '16px',
        lineHeight: '36px',
        width: '36px',
        textAlign: 'center',
        margin: 0,
      }}
    >
      {author.name.charAt(0).toUpperCase()}
    </Text>
  );
}

function CommentText({
  author,
  body,
  parent = false,
}: {
  author: EmailAuthor;
  body: string;
  parent?: boolean;
}) {
  return (
    <Section style={{ marginBottom: '16px' }}>
      <Row>
        <Column style={{ width: '48px', verticalAlign: 'top' }}>
          <AuthorAvatar author={author} />
        </Column>
        <Column style={{ verticalAlign: 'top' }}>
          <Text
            style={{
              ...titleStyle,
              fontSize: '16px',
              marginBottom: '4px',
              color: parent ? '#686868' : '#27272c',
            }}
          >
            {author.name}
          </Text>
          <Text
            style={
              parent
                ? {
                    ...textStyle,
                    borderLeft: '3px solid #d4d4d4',
                    paddingLeft: '10px',
                    color: '#757575',
                  }
                : textStyle
            }
          >
            {parent ? excerpt(body) : body}
          </Text>
        </Column>
      </Row>
    </Section>
  );
}

export const InstantNotificationEmail = ({
  details,
  settings,
  userCode,
  subscriptionCode,
}: IProps) => {
  const { context, headline, subject, buttonLabel, reason, preferenceAction } = details;
  const buttonLink = urlAppend(`${settings.siteUrl}${context.link}`, 'notification');
  const actionLink =
    preferenceAction === 'settings'
      ? notificationPreferencesUrl(settings, userCode)
      : urlAppend(
          `${settings.siteUrl}/email-unfollow?code=${encodeURIComponent(subscriptionCode)}`,
          'notification',
        );

  return (
    <Layout
      emailType="notification"
      preview={subject}
      settings={settings}
      userCode={userCode}
      showFeedback={false}
    >
      <Header>
        <Heading customStyle={{ padding: '0 10px', fontSize: '24px', fontWeight: 'bold' }}>
          {headline}
        </Heading>
      </Header>
      <Container style={{ padding: '0 20px 20px', margin: 0, maxWidth: '100%' }}>
        <ContentCard context={context} />
        {context.action === 'reply' && context.parent && (
          <CommentText author={context.parent.author} body={context.parent.body} parent />
        )}
        {context.action === 'update' ? (
          <Text style={{ ...textStyle, marginBottom: '20px' }}>{excerpt(context.body)}</Text>
        ) : (
          <CommentText author={context.actor} body={context.body} />
        )}
        <Button href={buttonLink}>{buttonLabel}</Button>
        <Section
          style={{
            borderTop: '1px solid #d4d4d4',
            marginTop: '20px',
            paddingTop: '12px',
            textAlign: 'center',
          }}
        >
          <Text style={labelStyle}>
            {reason}{' '}
            <Link
              href={actionLink}
              style={{ color: '#27272c', textDecoration: 'underline', fontWeight: 'bold' }}
            >
              {notificationActionLabels[preferenceAction]}
            </Link>
          </Text>
        </Section>
      </Container>
    </Layout>
  );
};

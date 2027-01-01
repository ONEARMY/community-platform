import { CSSProperties } from '@theme-ui/core';
import type { ContentReach, NotificationDisplay, TenantSettings } from 'oa-shared';
import { emailReachOf } from 'oa-shared';
import { Column, Container, Img, Row, Text } from 'react-email';
import { BoxText } from './components/box-text';
import { Button } from './components/button';
import { ButtonCallToAction } from './components/button-call-to-action';
import { Header } from './components/header';
import { Heading } from './components/heading';
import { Layout, urlAppend } from './Layout';
import { renderTiptapEmail } from './renderTiptapEmail';

interface IProps {
  notification: NotificationDisplay;
  settings: TenantSettings;
  userCode: string;
  newsId?: number;
  contentReach?: ContentReach;
  isPreview?: boolean;
}

export const NewsEmail = (props: IProps) => {
  const { notification, settings, userCode, newsId, contentReach = null, isPreview } = props;

  const buttonLink = urlAppend(`${settings.siteUrl}${notification.link}`, 'notification');
  const commentButtonLink = urlAppend(
    `${settings.siteUrl}${notification.link}#discussion`,
    'notification',
  );
  const buttonStyle: CSSProperties = {
    backgroundColor: '#E2EDF7',
    border: 0,
    borderRadius: '8px',
    color: '#27272c',
    fontSize: '12px',
    padding: '8px 16px',
  };

  return (
    <Layout
      emailType="notification"
      preview={notification.email.preview}
      settings={settings}
      userCode={userCode}
      reach={{ current: emailReachOf(contentReach), newsId }}
    >
      <Img
        src={notification.email.heroImage}
        alt={notification.title}
        style={{
          width: '100%',
          borderTopLeftRadius: '15px',
          borderTopRightRadius: '15px',
          maxHeight: '345px',
          objectFit: 'cover',
        }}
      />
      <Header>
        <Heading customStyle={{ padding: '0 20px', fontSize: '36px' }}>
          {notification.title}
        </Heading>
        {notification.email.displayDate && (
          <Heading as="h4" customStyle={{ color: '#696969', padding: '0 20px' }}>
            {notification.email.displayDate}
          </Heading>
        )}
      </Header>

      <Container
        style={{ padding: '0 20px 20px 20px', lineHeight: 1.5, margin: 0, maxWidth: '100%' }}
      >
        {isPreview && (
          <BoxText>
            <Text>Preview: if you haven't saved this news as a draft yet, links won't work.</Text>
          </BoxText>
        )}

        <Row>
          <Column>
            <table>
              <tr>
                <td style={{ paddingRight: '12px' }}>
                  <Button href={commentButtonLink} customStyle={buttonStyle}>
                    <Img
                      alt=""
                      height="15px"
                      src={`${settings.siteUrl}/assets/img/icon-comment.svg`}
                      width="15px"
                    />
                  </Button>
                </td>
                <td>
                  <Button href={buttonLink} customStyle={buttonStyle}>
                    {notification.email.buttonLabel}
                  </Button>
                </td>
              </tr>
            </table>
          </Column>
        </Row>
        {renderTiptapEmail(notification.email.content!)}
        {notification.tags && notification.tags.length > 0 && (
          <Text style={{ color: '#83ceeb' }}>
            {notification.tags.map((tag) => `#${tag.name}`).join(' ')}
          </Text>
        )}
        <ButtonCallToAction href={commentButtonLink} />
      </Container>
    </Layout>
  );
};

import { Body, Container, Head, Html, Img, Preview, Section } from 'react-email';
import { MessageSettings } from '../models/messageSettings';

type ReceiverMessageArgs = {
  messengerEmailAddress: string;
  messengerName: string | undefined;
  messengerUsername: string | null;
  receiverName: string;
  settings: MessageSettings;
  text: string;
};

export default function ReceiverMessage({
  receiverName,
  settings,
  text,
  messengerEmailAddress,
  messengerName,
  messengerUsername,
}: ReceiverMessageArgs) {
  const isMessengerName = messengerName && messengerName !== 'undefined';
  const name = isMessengerName ? messengerName : messengerUsername || 'Someone';

  const preview = `${name} sent you a message`;

  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: '#f4f6f7',
          fontFamily: "'Inter', Arial, sans-serif",
          fontSize: '14px',
          color: '#000000',
        }}
      >
        <Container
          style={{
            maxWidth: '600px',
          }}
        >
          <Container
            style={{
              background: '#fff',
              border: '2px solid black',
              borderRadius: '15px',
              padding: '15px',
              margin: '0 auto',
            }}
          >
            <Section>
              <Img width="85" alt={settings.siteName} src={settings.siteImage} />
              <p>Hi {receiverName},</p>
              <p>
                {messengerUsername ? (
                  <a href={`${settings.siteUrl}/u/${messengerUsername}`}>{name}</a>
                ) : (
                  <strong>{name}</strong>
                )}{' '}
                has sent you a message through{' '}
                <a href={settings.siteUrl} target="_blank">
                  {settings.siteName}
                </a>
                .
              </p>
              <p>Reply to them directly at {messengerEmailAddress}.</p>
              ---
              <p>
                <strong>{text}</strong>
              </p>
              ---
              <p>
                Thanks,
                <br />
                {settings.messageSignOff}
              </p>
            </Section>
          </Container>
          <Container
            style={{
              maxWidth: '600px',
            }}
          >
            <p style={{ textAlign: 'center' }}>
              You're getting this because you've chosen to let other community members contact you.
              To stop, <a href={settings.siteUrl + '/settings'}>change your settings</a>.
            </p>
          </Container>
        </Container>
      </Body>
    </Html>
  );
}

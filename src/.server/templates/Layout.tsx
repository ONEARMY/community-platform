// Similar to src/.server/templates/Layout.tsx

import type { TenantSettings } from 'oa-shared';
import React from 'react';
import { Body, Container, Head, Html, Img, Link, Preview, Section } from 'react-email';
import { Footer } from './components/footer';

const link = {
  color: '#27272c',
  fontWeight: 'bold',
  textDecoration: 'underline',
};

type EmailType = 'service' | 'moderation' | 'notification';

type LayoutArgs = {
  children: React.ReactNode;
  emailType: EmailType;
  preview: string;
  settings: TenantSettings;
  userCode?: string;
  showFeedback?: boolean;
};

export const urlAppend = (path: string, emailType: EmailType) => {
  const url = new URL(`${path}`);
  url.searchParams.append('utm_source', emailType);
  url.searchParams.append('utm_medium', 'email');
  return url.toString();
};

export const notificationPreferencesUrl = (settings: TenantSettings, userCode?: string) => {
  const path = userCode
    ? `${settings.siteUrl}/email-preferences?code=${encodeURIComponent(userCode)}`
    : `${settings.siteUrl}/settings/notifications`;
  return urlAppend(path, 'notification');
};

export const Layout = (props: LayoutArgs) => {
  const { children, emailType, preview, settings, userCode, showFeedback = true } = props;
  const preferencesUpdatePath = notificationPreferencesUrl(settings, userCode);

  const isNotificationEmail = emailType === 'notification';

  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: '#f4f6f7',
          fontFamily: "'Inter', Arial, sans-serif",
          fontSize: '14px',
          color: '#000000',
          maxWidth: '100%',
        }}
      >
        <Container
          style={{
            maxWidth: '600px',
            width: '100%',
          }}
        >
          <Link href={settings.siteUrl}>
            <Img
              alt={settings.siteName}
              height="85px"
              width="85px"
              src={settings.siteImage}
              style={{ margin: '30px auto' }}
            />
          </Link>
          <Section
            style={{
              background: '#fff',
              border: '2px solid black',
              borderRadius: '15px',
              margin: '0 auto',
            }}
          >
            {children}
          </Section>
          <Footer>
            {!isNotificationEmail && 'This is a service email.'}
            {isNotificationEmail && (
              <>
                <Link href={preferencesUpdatePath} style={link}>
                  Unsubscribe or update your email preferences.
                </Link>
              </>
            )}
            {showFeedback && (
              <>
                <br />
                Something's not right? Send us{' '}
                <Link href={`${settings.siteUrl}/feedback/#page=email`} style={link}>
                  feedback
                </Link>
                .
              </>
            )}
          </Footer>
        </Container>
      </Body>
    </Html>
  );
};

import {
  FacebookLinkPreview,
  LinkedInLinkPreview,
  TwitterLinkPreview,
} from '@automattic/social-previews';
import '@automattic/social-previews/style.css';

export type SocialApp = 'facebook' | 'x' | 'linkedin';

interface IProps {
  app: SocialApp;
  title: string;
  description: string;
  image?: string;
  url: string;
}

export default function SocialAppPreview({ app, ...link }: IProps) {
  if (app === 'facebook') {
    return <FacebookLinkPreview {...link} type="website" />;
  }

  if (app === 'x') {
    return (
      <TwitterLinkPreview {...link} cardType={link.image ? 'summary_large_image' : 'summary'} />
    );
  }

  return <LinkedInLinkPreview {...link} />;
}

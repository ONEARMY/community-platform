import accountSVG from '../../assets/icons/account.svg';
import chevronDownSVG from '../../assets/icons/chevron-down.svg';
import copyLinkSVG from '../../assets/icons/copy-link.svg';
import closeSVG from '../../assets/icons/cross-close.svg';
import deleteSVG from '../../assets/icons/delete.svg';
import editSVG from '../../assets/icons/edit.svg';
import emailSVG from '../../assets/icons/email.svg';
import emailOffSVG from '../../assets/icons/email-off.svg';
import emailStackSVG from '../../assets/icons/email-stack.svg';
import errorSVG from '../../assets/icons/error.svg';
import eyeSVG from '../../assets/icons/eye.svg';
import eyeCrossedSVG from '../../assets/icons/eye-crossed.svg';
import commentSVG from '../../assets/icons/icon-comment.svg';
import searchSVG from '../../assets/icons/icon-search.svg';
import starActiveSVG from '../../assets/icons/icon-star-active.svg';
import updateSVG from '../../assets/icons/icon-update.svg';
import impactSVG from '../../assets/icons/impact.svg';
import infoSVG from '../../assets/icons/info.svg';
import loadingSVG from '../../assets/icons/loading.svg';
import mapSVG from '../../assets/icons/map.svg';
import megaphoneSVG from '../../assets/icons/megaphone.svg';
import newsSVG from '../../assets/icons/news.svg';
import profileSVG from '../../assets/icons/profile.svg';
import remakeSVG from '../../assets/icons/remake.svg';
import replySVG from '../../assets/icons/reply.svg';
import replyOutlineSVG from '../../assets/icons/reply-outline.svg';
import serviceEmailSVG from '../../assets/icons/service-email.svg';
import successSVG from '../../assets/icons/success.svg';
import thunderboltSVG from '../../assets/icons/thunderbolt.svg';
import thunderboltGreySVG from '../../assets/icons/thunderbolt-grey.svg';
import warningSVG from '../../assets/icons/warning.svg';
import { SupporterIcon } from './SupporterIcon';

const imgStyle = {
  maxWidth: '100%',
};
interface IProps {
  src: string;
}

const ImageIcon = (props: IProps) => {
  return <img alt="icon" {...props} style={imgStyle} />;
};

export const iconMap = {
  account: <ImageIcon src={accountSVG} />,
  chevronDown: <ImageIcon src={chevronDownSVG} />,
  close: <ImageIcon src={closeSVG} data-cy="close" />,
  comment: <ImageIcon src={commentSVG} />,
  copyLink: <ImageIcon src={copyLinkSVG} />,
  delete: <ImageIcon src={deleteSVG} />,
  edit: <ImageIcon src={editSVG} />,
  email: <ImageIcon src={emailSVG} />,
  emailOff: <ImageIcon src={emailOffSVG} />,
  emailStack: <ImageIcon src={emailStackSVG} />,
  hide: <ImageIcon src={eyeCrossedSVG} />,
  impact: <ImageIcon src={impactSVG} />,
  loading: <ImageIcon src={loadingSVG} data-cy="icon-loading" />,
  map: <ImageIcon src={mapSVG} />,
  megaphone: <ImageIcon src={megaphoneSVG} />,
  news: <ImageIcon src={newsSVG} />,
  profile: <ImageIcon src={profileSVG} />,
  remake: <ImageIcon src={remakeSVG} />,
  reply: <ImageIcon src={replySVG} />,
  replyOutline: <ImageIcon src={replyOutlineSVG} />,
  search: <ImageIcon src={searchSVG} />,
  serviceEmail: <ImageIcon src={serviceEmailSVG} />,
  show: <ImageIcon src={eyeSVG} />,
  starActive: <ImageIcon src={starActiveSVG} />,
  supporter: <SupporterIcon />,
  thunderbolt: <ImageIcon src={thunderboltSVG} />,
  thunderboltGrey: <ImageIcon src={thunderboltGreySVG} />,
  update: <ImageIcon src={updateSVG} />,
  success: <ImageIcon src={successSVG} />,
  error: <ImageIcon src={errorSVG} />,
  warning: <ImageIcon src={warningSVG} />,
  info: <ImageIcon src={infoSVG} />,
};

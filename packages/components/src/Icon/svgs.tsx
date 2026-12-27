import React from 'react';
import accountSVG from '../../assets/icons/account.svg';
import chevronDownSVG from '../../assets/icons/chevron-down.svg';
import chevronLeftSVG from '../../assets/icons/chevron-left.svg';
import chevronRightSVG from '../../assets/icons/chevron-right.svg';
import contactSVG from '../../assets/icons/contact.svg';
import copyLinkSVG from '../../assets/icons/copy-link.svg';
import closeSVG from '../../assets/icons/cross-close.svg';
import crossCloseModalSVG from '../../assets/icons/cross-close-modal.svg';
import deleteSVG from '../../assets/icons/delete.svg';
import editSVG from '../../assets/icons/edit.svg';
import emailSVG from '../../assets/icons/email.svg';
import emailOffSVG from '../../assets/icons/email-off.svg';
import emailStackSVG from '../../assets/icons/email-stack.svg';
import errorSVG from '../../assets/icons/error.svg';
import eyeSVG from '../../assets/icons/eye.svg';
import eyeCrossedSVG from '../../assets/icons/eye-crossed.svg';
import hyperlinkSVG from '../../assets/icons/hyperlink.svg';
import arrowFullDownSVG from '../../assets/icons/icon-arrow-down.svg';
import arrowFullUpSVG from '../../assets/icons/icon-arrow-up.svg';
import commentSVG from '../../assets/icons/icon-comment.svg';
import difficultyLevel from '../../assets/icons/icon-difficulty-level.svg';
import searchSVG from '../../assets/icons/icon-search.svg';
import starActiveSVG from '../../assets/icons/icon-star-active.svg';
import updateSVG from '../../assets/icons/icon-update.svg';
import impactSVG from '../../assets/icons/impact.svg';
import infoSVG from '../../assets/icons/info.svg';
import loadingSVG from '../../assets/icons/loading.svg';
import mapSVG from '../../assets/icons/map.svg';
import gpsLocation from '../../assets/icons/map-gpsLocation.svg';
import megaphoneSVG from '../../assets/icons/megaphone.svg';
import newsSVG from '../../assets/icons/news.svg';
import profileSVG from '../../assets/icons/profile.svg';
import remakeSVG from '../../assets/icons/remake.svg';
import replySVG from '../../assets/icons/reply.svg';
import replyOutlineSVG from '../../assets/icons/reply-outline.svg';
import serviceEmailSVG from '../../assets/icons/service-email.svg';
import slidersSVG from '../../assets/icons/sliders.svg';
import stepSVG from '../../assets/icons/step.svg';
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
  style?: React.CSSProperties;
}

const ImageIcon = (props: IProps) => {
  return <img alt="icon" {...props} style={{ ...imgStyle, ...props.style }} />;
};

export const iconMap = {
  arrowFullDown: <ImageIcon src={arrowFullDownSVG} />,
  arrowFullUp: <ImageIcon src={arrowFullUpSVG} />,
  account: <ImageIcon src={accountSVG} />,
  chevronDown: <ImageIcon src={chevronDownSVG} />,
  chevronLeft: <ImageIcon src={chevronLeftSVG} />,
  chevronRight: <ImageIcon src={chevronRightSVG} />,
  close: <ImageIcon src={closeSVG} data-cy="close" />,
  crossCloseModal: <ImageIcon src={crossCloseModalSVG} data-cy="close-modal" />,
  comment: <ImageIcon src={commentSVG} />,
  contact: <ImageIcon src={contactSVG} />,
  copyLink: <ImageIcon src={copyLinkSVG} />,
  delete: <ImageIcon src={deleteSVG} />,
  difficultyLevel: <ImageIcon src={difficultyLevel} />,
  edit: <ImageIcon src={editSVG} />,
  email: <ImageIcon src={emailSVG} />,
  emailOff: <ImageIcon src={emailOffSVG} />,
  emailStack: <ImageIcon src={emailStackSVG} />,
  gpsLocation: <ImageIcon src={gpsLocation} />,
  hide: <ImageIcon src={eyeCrossedSVG} />,
  hyperlink: <ImageIcon src={hyperlinkSVG} />,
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
  sliders: <ImageIcon src={slidersSVG} />,
  starActive: <ImageIcon src={starActiveSVG} />,
  step: <ImageIcon src={stepSVG} />,
  supporter: <SupporterIcon />,
  thunderbolt: <ImageIcon src={thunderboltSVG} />,
  thunderboltGrey: <ImageIcon src={thunderboltGreySVG} />,
  update: <ImageIcon src={updateSVG} />,
  success: <ImageIcon src={successSVG} />,
  error: <ImageIcon src={errorSVG} />,
  warning: <ImageIcon src={warningSVG} />,
  info: <ImageIcon src={infoSVG} />,
};

/** @jsxImportSource theme-ui */

import styled from '@emotion/styled';
import type { Colors } from 'oa-themes';
import { IconContext } from 'react-icons';
import { FaCloudUploadAlt } from 'react-icons/fa';
import { MdAccountCircle, MdAdd, MdArrowBack, MdCheck, MdImage } from 'react-icons/md';
import type { SpaceProps } from 'styled-system';
import { space } from 'styled-system';
import type { ThemeUIStyleObject } from 'theme-ui';
import { DonateIcon } from './DonateIcon';
import { DownloadIcon } from './DownloadIcon';
import { ExternalUrl } from './ExternalUrl';
import { iconMap } from './svgs';
import type { IGlyphs } from './types';

export interface IProps extends React.ButtonHTMLAttributes<HTMLElement> {
  glyph: keyof IGlyphs;
  color?: Colors;
  filter?: string;
  size?: number | string;
  onClick?: () => void;
  sx?: ThemeUIStyleObject | undefined;
}

export const glyphs: IGlyphs = {
  'account-circle': <MdAccountCircle />,
  add: <MdAdd />,
  account: iconMap.account,
  'arrow-back': <MdArrowBack />,
  'arrow-full-down': iconMap.arrowFullDown,
  'arrow-full-up': iconMap.arrowFullUp,
  comment: iconMap.comment,
  donate: <DonateIcon />,
  contact: iconMap.contact,
  'copy-link': iconMap.copyLink,
  check: <MdCheck />,
  'chevron-down': iconMap.chevronDown,
  'chevron-left': iconMap.chevronLeft,
  'chevron-right': iconMap.chevronRight,
  close: iconMap.close,
  'close-modal': iconMap.crossCloseModal,
  delete: iconMap.delete,
  difficulty: iconMap.difficultyLevel,
  'download-cloud': <DownloadIcon />,
  edit: iconMap.edit,
  email: iconMap.email,
  'email-off': iconMap.emailOff,
  'email-stack': iconMap.emailStack,
  'external-url': <ExternalUrl />,
  'gps-location': iconMap.gpsLocation,
  hide: iconMap.hide,
  hyperlink: iconMap.hyperlink,
  image: <MdImage />,
  impact: iconMap.impact,
  loading: iconMap.loading,
  map: iconMap.map,
  megaphone: iconMap.megaphone,
  news: iconMap.news,
  profile: iconMap.profile,
  remake: iconMap.remake,
  reply: iconMap.reply,
  'reply-outline': iconMap.replyOutline,
  search: iconMap.search,
  'service-email': iconMap.serviceEmail,
  sliders: iconMap.sliders,
  'star-active': iconMap.starActive,
  step: iconMap.step,
  thunderbolt: iconMap.thunderbolt,
  'thunderbolt-grey': iconMap.thunderboltGrey,
  supporter: iconMap.supporter,
  show: iconMap.show,
  update: iconMap.update,
  upload: <FaCloudUploadAlt />,
  success: iconMap.success,
  error: iconMap.error,
  warning: iconMap.warning,
  info: iconMap.info,
};

export type IconProps = IProps & SpaceProps;

const IconWrapper = styled.div<IconProps>`
  display: inline-block;
  flex: 0 0 ${(props) => (props.size ? `${props.size}px` : '32px')};
  width: ${(props) => (props.size ? `${props.size}px` : '32px')};
  height: ${(props) => (props.size ? `${props.size}px` : '32px')};
  min-width: ${(props) => (props.size ? `${props.size}px` : '32px')};
  min-height: ${(props) => (props.size ? `${props.size}px` : '32px')};
  position: relative;
  ${space}
    ${(props) =>
      props.onClick &&
      `
    cursor: pointer;
  `};
`;

export const getGlyph = (glyph: string) => {
  return glyph in glyphs ? glyphs[glyph as keyof IGlyphs] : null;
};

export const Icon = (props: IconProps) => {
  const { glyph, size = 16, sx } = props;

  if (!getGlyph(glyph)) {
    return null;
  }

  return (
    <IconWrapper
      {...props}
      sx={{
        color: props.color ?? 'inherit',
        '& svg': {
          fontSize: size,
        },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: props.filter ?? 'unset',
        ...sx,
      }}
      size={size}
    >
      <IconContext.Provider
        value={{
          style: {
            width: size,
            height: size,
          },
        }}
      >
        {getGlyph(glyph)}
      </IconContext.Provider>
    </IconWrapper>
  );
};

import type { DBProfile, Profile } from 'oa-shared';
import { DEFAULT_PUBLIC_CONTACT_PREFERENCE } from 'src/pages/UserSettings/constants';

const specialCharactersPattern = /[^a-zA-Z0-9_-]/gi;

// remove special characters from string, also replacing spaces with dashes
export const stripSpecialCharacters = (text: string) => {
  return text ? text.split(' ').join('-').replace(specialCharactersPattern, '') : '';
};

// get special characters from string using the same pattern as stripSpecialCharacters
export const getSpecialCharacters = (text: string): string[] =>
  Array.from(text.matchAll(specialCharactersPattern)).map((x) => x[0]);

export const escapeFilterValue = (value: string) => value.replace(/[\\"]/g, '\\$&');

// convert to lower case and remove any special characters
export const formatLowerNoSpecial = (text: string) => {
  return stripSpecialCharacters(text).toLowerCase();
};

export const numberWithCommas = (number: number) => {
  return new Intl.NumberFormat('en-US').format(number);
};

export const shortFormatNumber = (num: number): string => {
  const units = [
    { value: 1000000, suffix: 'M' },
    { value: 1000, suffix: 'K' },
  ];

  for (const { value, suffix } of units) {
    if (num >= value) {
      return (num / value).toFixed(1).replace(/\.0$/, '') + suffix;
    }
  }

  return num.toString();
};

// Take a string and capitalises the first letter
// hello world => Hello world
export const capitalizeFirstLetter = (str: string) => {
  if (!str || typeof str !== 'string') {
    return '';
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const hasAdminRights = (user?: DBProfile | Partial<Profile>) => {
  if (!user) {
    return false;
  }
  const roles = user.roles && Array.isArray(user.roles) ? user.roles : [];

  return roles.includes('admin');
};

export const isUserContactable = (user: Partial<Profile> | null) => {
  if (typeof user?.isContactable === 'boolean') {
    return isContactable(user.isContactable);
  }

  return isContactable(null);
};

export const isContactable = (preference: boolean | null) => {
  return typeof preference === 'boolean' ? preference : DEFAULT_PUBLIC_CONTACT_PREFERENCE;
};

export const buildStatisticsLabel = ({
  stat,
  statUnit,
  usePlural,
}: {
  stat: number | undefined;
  statUnit: string;
  usePlural: boolean;
}): string => {
  if (stat === 1 || !usePlural) {
    return `${statUnit}`;
  }

  return `${statUnit}s`;
};

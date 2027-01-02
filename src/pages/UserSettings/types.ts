import type { ComponentType } from 'react';
import type { NavIcon } from 'src/pages/PageList';
import type { SettingsRoute } from './settingsTabs';

export interface ISettingsTab {
  header?: React.ReactNode;
  preBody?: ComponentType;
  body: ComponentType;
  bare?: boolean;
  icon: NavIcon;
  title: string;
  route: SettingsRoute;
}

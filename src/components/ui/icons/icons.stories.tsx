import type { Meta, StoryObj } from '@storybook/react-vite';
import Account from './account.svg?react';
import AddToHomeScreen from './add-to-home-screen.svg?react';
import Android from './android.svg?react';
import ArrowFullDown from './arrow-full-down.svg?react';
import ArrowFullRight from './arrow-full-right.svg?react';
import Check from './check.svg?react';
import Checklist from './checklist.svg?react';
import ChevronDown from './chevron-down.svg?react';
import ChevronLeft from './chevron-left.svg?react';
import ChevronRight from './chevron-right.svg?react';
import ChevronUp from './chevron-up.svg?react';
import Close from './close.svg?react';
import Comment from './comment.svg?react';
import Contact from './contact.svg?react';
import CopyLink from './copy-link.svg?react';
import Delete from './delete.svg?react';
import Donate from './donate.svg?react';
import Download from './download.svg?react';
import Edit from './edit.svg?react';
import Eye from './eye.svg?react';
import Image from './image.svg?react';
import Impact from './impact.svg?react';
import Information from './information.svg?react';
import Lock from './lock.svg?react';
import Ios from './ios.svg?react';
import MapGlobe from './map.svg?react';
import NavAcademy from './nav-academy.svg?react';
import NavActivity from './nav-activity.svg?react';
import NavAdmin from './nav-admin.svg?react';
import NavAudience from './nav-audience.svg?react';
import NavContent from './nav-content.svg?react';
import NavDesignGuide from './nav-design-guide.svg?react';
import NavEditProfile from './nav-edit-profile.svg?react';
import NavGuides from './nav-guides.svg?react';
import NavHome from './nav-home.svg?react';
import NavLibrary from './nav-library.svg?react';
import NavLogout from './nav-logout.svg?react';
import NavMap from './nav-map.svg?react';
import NavProfile from './nav-profile.svg?react';
import NavProjects from './nav-projects.svg?react';
import NavQuestions from './nav-questions.svg?react';
import NavResearch from './nav-research.svg?react';
import NavSettings from './nav-settings.svg?react';
import NavShare from './nav-share.svg?react';
import NavSupporter from './nav-supporter.svg?react';
import NavUpdates from './nav-updates.svg?react';
import Notifications from './notifications.svg?react';
import NotificationsActive from './notifications-active.svg?react';
import Search from './search.svg?react';
import Send from './send.svg?react';
import Share from './share.svg?react';
import Smartphone from './smartphone.svg?react';
import Stamp from './stamp.svg?react';
import StarActive from './star-active.svg?react';
import Success from './success.svg?react';
import Thunderbolt from './thunderbolt.svg?react';
import Update from './update.svg?react';
import VisitorsAppointment from './visitors-appointment.svg?react';
import VisitorsClosed from './visitors-closed.svg?react';
import VisitorsOpen from './visitors-open.svg?react';
import Website from './website.svg?react';

const icons = {
  Account,
  Check,
  Checklist,
  Close,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Search,
  Notifications,
  NotificationsActive,
  Comment,
  Update,
  Thunderbolt,
  Information,
  Lock,
  Eye,
  Image,
  StarActive,
  Website,
  Contact,
  ArrowFullDown,
  ArrowFullRight,
  MapGlobe,
  Send,
  NavShare,
  CopyLink,
  Delete,
  Stamp,
  Success,
  Donate,
  Download,
  Smartphone,
  Share,
  AddToHomeScreen,
  Ios,
  Android,
  Edit,
  VisitorsOpen,
  VisitorsAppointment,
  VisitorsClosed,
  Impact,
  NavAcademy,
  NavActivity,
  NavAdmin,
  NavAudience,
  NavContent,
  NavDesignGuide,
  NavEditProfile,
  NavGuides,
  NavHome,
  NavLibrary,
  NavLogout,
  NavMap,
  NavProfile,
  NavProjects,
  NavQuestions,
  NavResearch,
  NavSettings,
  NavSupporter,
  NavUpdates,
};

const meta: Meta = {
  title: 'Foundations/Icons',
  tags: ['!autodocs'],
};
export default meta;

type Story = StoryObj;

export const AllIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      {Object.entries(icons).map(([name, IconComponent]) => (
        <div
          key={name}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
        >
          <IconComponent style={{ width: 24, height: 24 }} />
          <span style={{ fontSize: 12 }}>{name}</span>
        </div>
      ))}
    </div>
  ),
};

export const CustomColor: Story = {
  render: () => (
    <div style={{ color: 'var(--color-primary)', display: 'flex', gap: 16 }}>
      <Close style={{ width: 32, height: 32 }} />
      <Search style={{ width: 32, height: 32 }} />
      <Notifications style={{ width: 32, height: 32 }} />
    </div>
  ),
};

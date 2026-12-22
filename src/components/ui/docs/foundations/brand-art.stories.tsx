import type { Meta, StoryObj } from '@storybook/react-vite';
import navAcademy from 'packages/components/assets/icons/nav-academy.svg';
import navActivity from 'packages/components/assets/icons/nav-activity.svg';
import navAudience from 'packages/components/assets/icons/nav-audience.svg';
import navContent from 'packages/components/assets/icons/nav-content.svg';
import navGuides from 'packages/components/assets/icons/nav-guides.svg';
import navLibrary from 'packages/components/assets/icons/nav-library.svg';
import navMap from 'packages/components/assets/icons/nav-map.svg';
import navProjects from 'packages/components/assets/icons/nav-projects.svg';
import navQuestions from 'packages/components/assets/icons/nav-questions.svg';
import navResearch from 'packages/components/assets/icons/nav-research.svg';
import navSettings from 'packages/components/assets/icons/nav-settings.svg';
import celebration from 'packages/components/assets/images/celebration.svg';
import email from 'packages/components/assets/images/email.svg';
import mapCluster from '@/assets/icons/map-cluster.svg';
import mapCollection from '@/assets/icons/map-collection.svg';
import mapCommunity from '@/assets/icons/map-community.svg';
import mapMachine from '@/assets/icons/map-machine.svg';
import mapMember from '@/assets/icons/map-member.svg';
import mapAwaitingModeration from '@/assets/icons/map-unpproved-pin.svg';
import mapWorkspace from '@/assets/icons/map-workspace.svg';
import mapWorkspaceVerified from '@/assets/icons/map-workspace-verified.svg';
import notFound from '@/assets/images/404error.png';
import author from '@/assets/images/author.svg';
import badgeCollectionPoint from '@/assets/images/badges/pt-collection-point.svg';
import badgeLocalCommunity from '@/assets/images/badges/pt-local-community.svg';
import badgeMachineShop from '@/assets/images/badges/pt-machine-shop.svg';
import badgeMember from '@/assets/images/badges/pt-member.svg';
import badgeWorkspace from '@/assets/images/badges/pt-workspace.svg';
import confetti from '@/assets/images/confetti.svg';
import defaultMember from '@/assets/images/default_member.svg';
import howtoHeader from '@/assets/images/header-section/howto-header-icon.svg';
import logo from '@/assets/images/logo.svg';
import officialLogo from '@/assets/images/precious-plastic-logo-official.svg';
import remakesEmptyState from '@/assets/images/remakes-empty-state.png';
import fixingFashionMember from '@/assets/images/themes/fixing-fashion/avatar_member_lg.svg';
import fixingFashionSpace from '@/assets/images/themes/fixing-fashion/avatar_space_lg.svg';
import projectKampMember from '@/assets/images/themes/project-kamp/avatar_member_lg.svg';
import projectKampSpace from '@/assets/images/themes/project-kamp/avatar_space_lg.svg';
import fixingFashionLogo from '@/assets/images/themes/fixing-fashion/fixing-fashion-header.png';
import projectKampLogo from 'packages/components/assets/images/themes/project-kamp/project-kamp-header.png';
import oneArmyLogo from '../../icons/one-army-logo.svg';
import { useStorybookTenant } from '../../../../../.storybook/tenants';
import { AppIcon } from '../../app-icon';
import { PhoneFrame } from '../../phone-frame';

type Art = { name: string; src: string };

function Gallery({ items, size = 'md' }: { items: Art[]; size?: 'sm' | 'md' | 'lg' }) {
  const imageSize = { sm: 'size-16', md: 'size-24', lg: 'h-32 w-48' }[size];

  return (
    <div className="flex flex-wrap gap-6">
      {items.map((item) => (
        <figure key={item.name} className="flex w-32 flex-col items-center gap-2">
          <img src={item.src} alt={item.name} className={`${imageSize} object-contain`} />
          <figcaption className="text-center text-sm text-muted-foreground">{item.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}

const meta: Meta = {
  title: 'Foundations/Brand art',
  tags: ['!autodocs'],
};
export default meta;

type Story = StoryObj;

const platformLogos: Record<string, Art[]> = {
  pp: [
    { name: 'Precious Plastic', src: logo },
    { name: 'Precious Plastic, official', src: officialLogo },
  ],
  pk: [{ name: 'Project Kamp', src: projectKampLogo }],
  ff: [{ name: 'Fixing Fashion', src: fixingFashionLogo }],
};

export const Logos: Story = {
  render: (_args, { globals }) => {
    const theme = globals.theme ?? 'pp';
    const platform = theme in platformLogos ? [theme] : Object.keys(platformLogos);
    const items = platform.flatMap((id) => platformLogos[id]);

    return <Gallery items={[...items, { name: 'ONE ARMY', src: oneArmyLogo }]} />;
  },
};

export const ProfileBadges: Story = {
  render: () => (
    <Gallery
      items={[
        { name: 'Member', src: badgeMember },
        { name: 'Workspace', src: badgeWorkspace },
        { name: 'Machine shop', src: badgeMachineShop },
        { name: 'Collection point', src: badgeCollectionPoint },
        { name: 'Community point', src: badgeLocalCommunity },
        { name: 'Project Kamp member', src: projectKampMember },
        { name: 'Project Kamp space', src: projectKampSpace },
        { name: 'Fixing Fashion member', src: fixingFashionMember },
        { name: 'Fixing Fashion space', src: fixingFashionSpace },
        { name: 'No profile photo', src: defaultMember },
      ]}
    />
  ),
};

export const MapPins: Story = {
  render: () => (
    <Gallery
      size="sm"
      items={[
        { name: 'Member', src: mapMember },
        { name: 'Workspace', src: mapWorkspace },
        { name: 'Workspace, verified', src: mapWorkspaceVerified },
        { name: 'Machine shop', src: mapMachine },
        { name: 'Collection point', src: mapCollection },
        { name: 'Community point', src: mapCommunity },
        { name: 'Awaiting moderation', src: mapAwaitingModeration },
        { name: 'Cluster', src: mapCluster },
      ]}
    />
  ),
};

export const Illustrations: Story = {
  render: () => (
    <Gallery
      size="lg"
      items={[
        { name: 'Celebration', src: celebration },
        { name: 'Email sent', src: email },
        { name: 'Confetti', src: confetti },
        { name: 'Author tag', src: author },
        { name: 'Projects header', src: howtoHeader },
        { name: 'Page not found', src: notFound },
        { name: 'No remakes yet', src: remakesEmptyState },
      ]}
    />
  ),
};

export const NavigationIcons: Story = {
  render: () => (
    <Gallery
      size="sm"
      items={[
        { name: 'Projects', src: navProjects },
        { name: 'Research', src: navResearch },
        { name: 'Questions', src: navQuestions },
        { name: 'Map', src: navMap },
        { name: 'Library', src: navLibrary },
        { name: 'Academy', src: navAcademy },
        { name: 'Settings', src: navSettings },
        { name: 'Audience', src: navAudience },
        { name: 'Content', src: navContent },
        { name: 'Activity', src: navActivity },
        { name: 'Guides', src: navGuides },
      ]}
    />
  ),
};

function PhoneWithAppIcon() {
  const tenant = useStorybookTenant();
  return (
    <div className="flex items-end gap-8">
      <PhoneFrame>
        <div className="grid w-full grid-cols-3 justify-items-center gap-y-3">
          <AppIcon />
          <AppIcon src={tenant.appIcon} name={tenant.name} />
          <AppIcon />
          <AppIcon />
          <AppIcon />
          <AppIcon />
        </div>
      </PhoneFrame>
      <AppIcon src={tenant.appIcon} name={tenant.name} />
      <AppIcon />
    </div>
  );
}

export const PhoneAndAppIcons: Story = {
  render: () => <PhoneWithAppIcon />,
};

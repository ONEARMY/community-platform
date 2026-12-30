import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button';
import { Card } from '../card';
import { Input } from '../input';
import { SettingsToggleSection, VisitorPolicyFields } from '../patterns/settings-toggle-section.stories';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs';

const tabs = ['Profile', 'Map', 'Notifications', 'Account'];

type SettingsPageProps = {
  orientation: 'horizontal' | 'vertical';
};

function SettingsPage({ orientation }: SettingsPageProps) {
  return (
    <div className="w-full max-w-200 px-2 sm:px-0">
      <Tabs defaultValue="Profile" orientation={orientation}>
        <div className="flex min-w-0 group-data-vertical/tabs:contents">
          <TabsList
            variant="outline"
            className="group-data-horizontal/tabs:min-w-0 group-data-horizontal/tabs:flex-1"
          >
            {tabs.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {tabs.map((tab) => (
          <TabsContent key={tab} value={tab}>
            <div className="flex flex-col gap-4 sm:gap-6">
              <Card variant="panel" className="-mx-2 sm:mx-0">
                <h2 className="font-heading text-2xl sm:text-3xl">Main profile</h2>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`layout-display-name-${tab}`} className="font-heading text-base">
                    Display name *
                  </label>
                  <Input id={`layout-display-name-${tab}`} defaultValue="Precious Plastic Melbourne" />
                </div>
                <SettingsToggleSection
                  title="Contact preference"
                  description="Do you want people to be able to contact you? We'll email you their message."
                  label="I want people to be able to contact me"
                  defaultChecked
                />
              </Card>
              <Card variant="panel" className="-mx-2 sm:mx-0">
                <h2 className="font-heading text-2xl sm:text-3xl">On Precious Plastic</h2>
                <SettingsToggleSection
                  title="Visitors"
                  description="This shows on your public profile. Add opening hours or other details below."
                  label="Show my visitor policy"
                  defaultChecked
                >
                  <VisitorPolicyFields />
                </SettingsToggleSection>
              </Card>
              <Button size="lg" className="self-start">
                Save profile
              </Button>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

const meta = {
  title: 'Layouts/SettingsPage',
  component: SettingsPage,
  args: { orientation: 'vertical' },
  parameters: {
    docs: {
      description: {
        component:
          'The settings page: tabs down the side, then cards of settings with a save button below. Tabs move to the top on small screens. Mirrors `SettingsPage`, `SettingsFormTab` and `SettingsPageUserProfile` (`/settings/profile`). Built from Tabs, Card, Input, Button and the SettingsToggleSection pattern. Every tab uses this spacing. Every tab shows the profile here. The tab icons, the page frame and the image and map fields are left out: they still come from `oa-components` or `theme-ui`.',
      },
    },
  },
} satisfies Meta<typeof SettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  args: { orientation: 'horizontal' },
  globals: { viewport: { value: 'mobile' } },
};

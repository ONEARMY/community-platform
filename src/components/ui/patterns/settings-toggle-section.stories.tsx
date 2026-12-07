import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useState } from 'react';
import { Label } from '../label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select';
import { Switch } from '../switch';
import { Textarea } from '../textarea';

type SettingsToggleSectionProps = {
  title: string;
  description: string;
  label: string;
  defaultChecked?: boolean;
  children?: ReactNode;
};

export function SettingsToggleSection({
  title,
  description,
  label,
  defaultChecked = false,
  children,
}: SettingsToggleSectionProps) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-heading text-xl">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
      <Label size="base" weight="normal">
        <Switch checked={checked} onCheckedChange={setChecked} />
        {label}
      </Label>
      {checked && children && <div className="mt-3 flex flex-col gap-5">{children}</div>}
    </div>
  );
}

const visitorPolicies = [
  { value: 'open', label: 'Open to visitors' },
  { value: 'appointment', label: 'By appointment' },
  { value: 'closed', label: 'Closed to visitors' },
];

export function VisitorPolicyFields() {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="pattern-visitor-policy" className="font-heading text-base">
          Visitor policy *
        </label>
        <Select items={visitorPolicies} defaultValue="open">
          <SelectTrigger id="pattern-visitor-policy" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {visitorPolicies.map((policy) => (
              <SelectItem key={policy.value} value={policy.value}>
                {policy.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="pattern-visitor-details" className="font-heading text-base">
          Visitor details
        </label>
        <Textarea
          id="pattern-visitor-details"
          variant="filled"
          placeholder="Opening hours, how to find us, anything to bring"
        />
      </div>
    </>
  );
}

const meta = {
  title: 'Patterns/SettingsToggleSection',
  component: SettingsToggleSection,
  excludeStories: ['SettingsToggleSection', 'VisitorPolicyFields'],
  args: {
    title: 'Contact preference',
    description: "Do you want people to be able to contact you? We'll email you their message.",
    label: 'I want people to be able to contact me',
    defaultChecked: true,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A settings section with a heading, a short description and a switch. Turning the switch on can reveal more fields. Mirrors `PublicContactSection` and `VisitorSection` on the profile settings page (`/settings/profile`). The real visitor policy select still comes from `oa-components`, so this uses the Select from this library.',
      },
    },
  },
} satisfies Meta<typeof SettingsToggleSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Off: Story = {
  args: { defaultChecked: false },
};

const visitorArgs = {
  title: 'Visitors',
  description: 'This shows on your public profile. Add opening hours or other details below.',
  label: 'Show my visitor policy',
  defaultChecked: true,
  children: <VisitorPolicyFields />,
};

export const RevealsFields: Story = {
  args: visitorArgs,
};

export const Mobile: Story = {
  args: visitorArgs,
  globals: { viewport: { value: 'mobile' } },
};

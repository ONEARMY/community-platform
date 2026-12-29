import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';

const meta: Meta<typeof Card> = {
  title: 'Primitives/Card',
  component: Card,
};
export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {
  render: () => (
    <Card style={{ width: 320 }}>
      <CardHeader>
        <CardTitle>Profile type</CardTitle>
        <CardDescription>Members grouped by profile type</CardDescription>
      </CardHeader>
      <CardContent>
        <span className="text-2xl font-semibold">128</span>
      </CardContent>
    </Card>
  ),
};

export const Flat: Story = {
  render: () => (
    <Card variant="flat" style={{ width: 320 }}>
      <h2 className="m-0 font-heading text-card-heading">Research overview</h2>
      <span className="text-sm text-muted-foreground">Matches the legacy oa-components card.</span>
    </Card>
  ),
};

export const Featured: Story = {
  render: () => (
    <Card variant="featured" style={{ width: 320 }}>
      <CardHeader>
        <CardTitle>Who can do what</CardTitle>
        <CardDescription variant="inherit">What each role lets someone do.</CardDescription>
      </CardHeader>
    </Card>
  ),
};

export const Flush: Story = {
  render: () => (
    <Card variant="flush" style={{ width: 320 }}>
      <div className="aspect-hero rounded-t-card bg-muted" />
      <div className="flex flex-col gap-2 p-4">
        <h2 className="m-0 font-heading text-card-heading">Profile</h2>
        <span className="text-sm text-muted-foreground">
          Outlined, no padding, so media sits edge to edge.
        </span>
      </div>
    </Card>
  ),
};

export const Panel: Story = {
  render: () => (
    <Card variant="panel" style={{ width: 320 }}>
      <h2 className="m-0 font-heading text-3xl">Main profile</h2>
      <span className="text-sm text-muted-foreground">
        Outlined from sm up, edge-to-edge with a shadow below.
      </span>
    </Card>
  ),
};

const profileTypeCounts = [
  { name: 'Member', count: 812 },
  { name: 'Space', count: 46 },
  { name: 'Collection', count: 12 },
];

export const WithStatTiles: Story = {
  render: () => (
    <Card style={{ width: 420 }}>
      <CardHeader>
        <CardTitle>Profile type</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          {profileTypeCounts.map((profileType) => (
            <div key={profileType.name} className="flex flex-col gap-1">
              <span className="text-2xl font-semibold">{profileType.count}</span>
              <span className="text-sm text-muted-foreground">{profileType.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      {(['default', 'featured', 'outline', 'flat'] as const).map((variant) => (
        <Card key={variant} variant={variant} style={{ width: 240 }}>
          <CardHeader>
            <CardTitle>{variant}</CardTitle>
            <CardDescription>The {variant} card</CardDescription>
          </CardHeader>
          <CardContent>Card content</CardContent>
        </Card>
      ))}
    </div>
  ),
};

export const ContentVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      {(['default', 'muted'] as const).map((variant) =>
        (['none', 'sm', 'md', 'lg'] as const).map((gap) => (
          <Card key={`${variant}-${gap}`} style={{ width: 200 }}>
            <CardHeader>
              <CardTitle>
                {variant}, gap {gap}
              </CardTitle>
            </CardHeader>
            <CardContent variant={variant} gap={gap} className="flex flex-col">
              <span>First line</span>
              <span>Second line</span>
            </CardContent>
          </Card>
        )),
      )}
    </div>
  ),
};

export const LongTitle: Story = {
  render: () => (
    <Card style={{ width: 320 }}>
      <CardHeader>
        <CardTitle>
          How we turned a year of beach clean-ups into a community recycling workshop
        </CardTitle>
        <CardDescription>A long title wraps onto several lines</CardDescription>
      </CardHeader>
      <CardContent>Card content</CardContent>
    </Card>
  ),
};

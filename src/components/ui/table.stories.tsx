import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './table';

const meta: Meta<typeof Table> = {
  title: 'Primitives/Table',
  component: Table,
};
export default meta;

type Story = StoryObj<typeof Table>;

const categories = [
  { name: 'Bottles', type: 'Projects', description: 'PET bottle recycling machines' },
  { name: 'Community', type: 'Questions', description: 'General community questions' },
  { name: 'Updates', type: 'News', description: 'Platform announcements' },
];

export const Default: Story = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Description</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categories.map((category) => (
          <TableRow key={category.name}>
            <TableCell>{category.name}</TableCell>
            <TableCell>{category.type}</TableCell>
            <TableCell variant="muted">{category.description}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

export const WithCaptionAndFooter: Story = {
  render: () => (
    <Table>
      <TableCaption>A list of categories.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categories.map((category) => (
          <TableRow key={category.name}>
            <TableCell>{category.name}</TableCell>
            <TableCell>{category.type}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>{categories.length}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Row</TableHead>
          <TableHead>Default cell</TableHead>
          <TableHead>Muted cell</TableHead>
          <TableHead>Strong cell</TableHead>
          <TableHead>Truncated cell</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(['default', 'muted'] as const).map((variant) => (
          <TableRow key={variant} variant={variant}>
            <TableCell>{variant}</TableCell>
            <TableCell>Bottles</TableCell>
            <TableCell variant="muted">Projects</TableCell>
            <TableCell variant="strong">128</TableCell>
            <TableCell truncate className="max-w-40">
              PET bottle recycling machines and the moulds that go with them
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

export const StickyColumns: Story = {
  render: () => (
    <div className="max-w-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sticky="left">Name</TableHead>
            {['Type', 'Description', 'Owner', 'Created', 'Updated'].map((column) => (
              <TableHead key={column}>{column}</TableHead>
            ))}
            <TableHead sticky="right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.name}>
              <TableCell sticky="left">{category.name}</TableCell>
              <TableCell>{category.type}</TableCell>
              <TableCell>{category.description}</TableCell>
              <TableCell>Admin</TableCell>
              <TableCell>12 Oct 2026</TableCell>
              <TableCell>14 Oct 2026</TableCell>
              <TableCell sticky="right">
                <Button variant="outline" size="sm">
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};

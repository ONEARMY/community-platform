import { Link } from 'react-router';
import { GUIDES_PATH } from 'src/pages/Admin/Guides/guides';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import NavBanner from '@/components/ui/icons/nav-banner.svg?react';
import NavGuides from '@/components/ui/icons/nav-guides.svg?react';
import NavUpdates from '@/components/ui/icons/nav-updates.svg?react';

const SHORTCUTS = [
  { label: 'Write news', to: '/news/create', icon: NavUpdates },
  { label: 'Change the banner', to: '/admin/banners', icon: NavBanner },
  { label: 'Read the guides', to: GUIDES_PATH, icon: NavGuides },
];

export function ShortcutsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Shortcuts</h2>
        </CardTitle>
      </CardHeader>
      <CardContent gap="sm" className="flex flex-col">
        {SHORTCUTS.map(({ label, to, icon: Icon }) => (
          <Button
            key={to}
            variant="outline"
            size="lg"
            className="justify-start"
            nativeButton={false}
            render={<Link to={to} />}
          >
            <Icon aria-hidden="true" />
            {label}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

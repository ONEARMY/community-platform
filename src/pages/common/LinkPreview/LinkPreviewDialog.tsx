import { lazy, Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { SocialApp } from './SocialAppPreview';

const SocialAppPreview = lazy(() => import('./SocialAppPreview'));

const apps: { value: 'whatsapp' | SocialApp; label: string }[] = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'x', label: 'X' },
  { value: 'linkedin', label: 'LinkedIn' },
];

interface IProps {
  title: string;
  description: string;
  image?: string;
  url: string;
}

export function LinkPreviewDialog({ title, description, image, url }: IProps) {
  const [app, setApp] = useState(apps[0].value);
  const domain = url.replace(/^https?:\/\//, '').split('/')[0];

  return (
    <Dialog>
      <DialogTrigger render={<Button type="button" variant="outline" />}>
        See link preview
      </DialogTrigger>
      <DialogContent className="max-h-11/12 overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Link preview</DialogTitle>
          <DialogDescription>Roughly how this link will look in each app.</DialogDescription>
        </DialogHeader>

        <ToggleGroup
          aria-label="App"
          value={[app]}
          onValueChange={([value]) => value && setApp(value)}
        >
          {apps.map(({ value, label }) => (
            <ToggleGroupItem key={value} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {app === 'whatsapp' ? (
          <div className="max-w-sm overflow-hidden rounded-md border">
            {image && (
              <img
                src={image}
                alt="Link preview"
                className="aspect-1200/630 w-full border-b object-cover"
              />
            )}
            <div className="flex flex-col gap-1 p-3 text-sm wrap-anywhere">
              <p className="font-semibold">{title}</p>
              <p className="text-muted-foreground">{description}</p>
              <p className="text-xs text-muted-foreground">{domain}</p>
            </div>
          </div>
        ) : (
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
            <SocialAppPreview
              app={app}
              title={title}
              description={description}
              image={image}
              url={url}
            />
          </Suspense>
        )}
      </DialogContent>
    </Dialog>
  );
}

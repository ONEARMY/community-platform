import { MAX_GROW_PHOTOS } from 'src/config/growPhotos';
import { AdminSectionIndex } from '../AdminSectionIndex';

export interface SettingsOverview {
  colours: { name: string; value: string }[];
  bannerText: string | null;
  hasNewsCta: boolean;
  hasWelcomeEmail: boolean;
  growPhotoCount: number;
}

interface IProps {
  settings: SettingsOverview;
}

const strong = (text: string) => <strong className="font-semibold">{text}</strong>;

const getStatus = (isSet: boolean) => (isSet ? strong('Set') : <>{strong('Not set')} yet</>);

export function SettingsIndexPage({ settings }: IProps) {
  const { colours, bannerText, hasNewsCta, hasWelcomeEmail, growPhotoCount } = settings;

  return (
    <AdminSectionIndex
      section="Settings"
      description="How your community looks and works. Each card shows what's set now."
      facts={{
        '/admin/settings/theme': {
          main: colours.length > 0 ? strong('Now') : getStatus(false),
          extra: colours.length > 0 && (
            <ul className="flex gap-1">
              {colours.map(({ name, value }) => (
                <li
                  key={name}
                  className="size-5 rounded-full border border-input"
                  style={{ backgroundColor: value }}
                >
                  <span className="sr-only">
                    {name}: {value}
                  </span>
                </li>
              ))}
            </ul>
          ),
        },
        '/admin/banners': {
          main: strong(bannerText ? 'On' : 'Off'),
          extra: bannerText && <span className="truncate text-muted-foreground">{bannerText}</span>,
        },
        '/admin/settings/news-cta': { main: getStatus(hasNewsCta) },
        '/admin/settings/welcome-email': { main: getStatus(hasWelcomeEmail) },
        '/admin/settings/grow': {
          main: <>{strong(`${growPhotoCount} of ${MAX_GROW_PHOTOS}`)} photos</>,
        },
      }}
    />
  );
}

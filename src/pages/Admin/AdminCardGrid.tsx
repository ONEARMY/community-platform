import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { NavIcon } from 'src/pages/PageList';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export interface AdminCardFact {
  main: ReactNode;
  extra?: ReactNode;
}

interface AdminCard {
  label: string;
  href: string;
  icon: NavIcon;
  description?: string;
  fact?: AdminCardFact;
}

interface IProps {
  cards: AdminCard[];
  featured?: boolean;
}

export function AdminCardGrid({ cards, featured = false }: IProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(({ label, href, icon: Icon, description, fact }) => (
        <li
          key={href}
          className="relative min-w-0 rounded-card has-focus-visible:ring-3 has-focus-visible:ring-ring"
        >
          <Card variant={featured ? 'featured' : 'default'} className="h-full">
            <CardContent gap="sm" className={featured ? 'flex flex-1 flex-col' : 'flex flex-1'}>
              <Icon
                aria-hidden="true"
                className={featured ? 'size-8 shrink-0' : 'size-6 shrink-0'}
              />
              <div className="flex min-w-0 flex-col gap-1">
                <CardTitle>
                  <Link to={href} className="outline-none after:absolute after:inset-0">
                    {label}
                  </Link>
                </CardTitle>
                <CardDescription variant={featured ? 'inherit' : 'muted'}>
                  {description}
                </CardDescription>
              </div>
            </CardContent>
            {fact && (
              <CardContent gap="sm" className="flex flex-col">
                <Separator />
                <div className="flex min-h-6 items-center justify-between gap-3 text-sm">
                  <span className="shrink-0">{fact.main}</span>
                  {fact.extra}
                </div>
              </CardContent>
            )}
          </Card>
        </li>
      ))}
    </ul>
  );
}

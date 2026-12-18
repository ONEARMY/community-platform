import { Unstyled } from '@storybook/addon-docs/blocks';
import { linkTo } from '@storybook/addon-links';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import OneArmyLogo from '@/components/ui/icons/one-army-logo.svg?react';
import { getTenantVariables, scopedTenantTokens, tenantIds, tenants } from './tenants';

type DocLinkProps = {
  to: string;
  className?: string;
  children: ReactNode;
};

function DocLink({ to, className, children }: DocLinkProps) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    linkTo(to)();
  };

  return (
    <a href={`/?path=/docs/${to}`} target="_top" onClick={onClick} className={className}>
      {children}
    </a>
  );
}

function Section({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-2xl">{title}</h2>
        {intro && <p className="text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function Hero() {
  return (
    <div className="flex flex-col gap-6 rounded-card bg-softblue p-8 text-foreground sm:p-12">
      <div className="flex items-center gap-3">
        <OneArmyLogo className="size-10" aria-hidden />
        <span className="text-sm font-bold tracking-wide uppercase">ONE ARMY design system</span>
      </div>
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl sm:text-5xl">Platform UI</h1>
        <p className="max-w-xl text-lg">
          The components, patterns and rules behind three community platforms.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<DocLink to="foundations-colour--docs">Start with foundations</DocLink>}
        />
        <Button
          size="lg"
          variant="ghost"
          nativeButton={false}
          render={<DocLink to="patterns-introduction--docs">Browse patterns</DocLink>}
        />
      </div>
    </div>
  );
}

function Platforms() {
  return (
    <Section
      title="One library, three platforms"
      intro="Each platform sets its own brand colours and app icon. Everything else is shared."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {tenantIds.map((id) => (
          <Card
            key={id}
            variant="flat"
            style={{ ...getTenantVariables(id), ...scopedTenantTokens } as CSSProperties}
          >
            <div className="flex h-20 overflow-hidden rounded-md border-2 border-outline">
              <div className="flex-2 bg-primary" />
              <div className="flex-1 bg-secondary" />
            </div>
            <div className="flex items-center gap-3">
              <img
                src={tenants[id].appIcon}
                alt=""
                className="size-10 rounded-lg shadow-sm ring-1 ring-border"
              />
              <h3 className="font-heading text-xl">{tenants[id].name}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">Follow</Button>
              <Badge variant="outline">Projects</Badge>
            </div>
          </Card>
        ))}
      </div>
      <Banner>Switch platform with the paintbrush in the toolbar. Every story updates.</Banner>
    </Section>
  );
}

const principles = [
  {
    title: 'Helpful',
    text: 'Leave people knowing what to do next. Never blame them.',
  },
  {
    title: 'Simple',
    text: 'Short sentences and plain words. Many readers use a translation tool.',
  },
  {
    title: 'Encouraging',
    text: 'Get excited about people and what they make, not our features.',
  },
  {
    title: 'Accessible',
    text: 'Every story passes the accessibility checks in every platform theme.',
  },
];

function Principles() {
  return (
    <Section title="Our principles" intro="How we write and build, on every platform.">
      <div className="grid gap-4 sm:grid-cols-2">
        {principles.map((principle) => (
          <div key={principle.title} className="flex flex-col gap-1 border-l-4 border-outline pl-4">
            <h3 className="font-heading text-lg">{principle.title}</h3>
            <p className="text-muted-foreground">{principle.text}</p>
          </div>
        ))}
      </div>
      <DocLink to="foundations-tone-of-voice--docs" className="text-link underline">
        Read the tone of voice guide
      </DocLink>
    </Section>
  );
}

const sections = [
  {
    title: 'Design guidance',
    text: 'Who we design for, and what good looks like here. Start here.',
    to: 'foundations-design-guidance--docs',
  },
  {
    title: 'Foundations',
    text: 'Colour, type, spacing, icons, brand art and tone of voice.',
    to: 'foundations-colour--docs',
  },
  {
    title: 'Components',
    text: 'Primitives, forms, feedback, overlays, navigation and platform pieces.',
    to: 'primitives-button--docs',
  },
  {
    title: 'Patterns',
    text: 'Components put together the way the platform repeats them.',
    to: 'patterns-introduction--docs',
  },
  {
    title: 'Layouts',
    text: 'Whole pages, and how they change on small screens.',
    to: 'layouts-introduction--docs',
  },
];

function Explore() {
  return (
    <Section title="Explore the guide">
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <DocLink key={section.title} to={section.to} className="group sm:first:col-span-2">
            <Card variant="flat" className="h-full">
              <h3 className="font-heading text-xl group-hover:underline">{section.title} →</h3>
              <p className="text-muted-foreground">{section.text}</p>
            </Card>
          </DocLink>
        ))}
      </div>
    </Section>
  );
}

function GetStarted() {
  return (
    <Section title="Get started">
      <div className="grid gap-4 sm:grid-cols-2">
        <Card variant="flat">
          <h3 className="font-heading text-xl">Designing</h3>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>Each component has a Docs page with its variants and states.</li>
            <li>Where two components overlap, the page says which to pick.</li>
            <li>Match a pattern or layout when you design a page.</li>
          </ul>
        </Card>
        <Card variant="flat">
          <h3 className="font-heading text-xl">Building</h3>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>
              Run it locally with <code>bun run storybook:ui</code>.
            </li>
            <li>
              Import from <code>@/components/ui</code>, not <code>oa-components</code>.
            </li>
            <li>
              Read <code>src/components/ui/README.md</code> before adding a component.
            </li>
          </ul>
        </Card>
      </div>
    </Section>
  );
}

export function Home() {
  return (
    <Unstyled>
      <div className="flex flex-col gap-12 font-sans text-foreground">
        <Hero />
        <Platforms />
        <Principles />
        <Explore />
        <GetStarted />
        <p className="text-sm text-muted-foreground">
          Spotted a problem or want to suggest a change?{' '}
          <a
            href="https://github.com/ONEARMY/community-platform/issues/new/choose"
            target="_blank"
            rel="noreferrer"
            className="text-link underline"
          >
            Open an issue on GitHub
          </a>{' '}
          with a link to the story.
        </p>
      </div>
    </Unstyled>
  );
}

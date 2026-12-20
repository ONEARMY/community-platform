import type { Meta, StoryObj } from '@storybook/react-vite';
import type { TenantSettings } from 'oa-shared';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { Body, Html, render } from 'react-email';
import { toTenantId } from '../tenants';
import { clientQuirksMarkdown, withClientQuirksBanner } from './ClientQuirksBanner';
import { tenantSettings } from './fixtures';

type EmailPreviewProps = {
  email: (settings: TenantSettings) => ReactElement;
  partial?: boolean;
  plainText?: boolean;
  theme?: unknown;
};

export type EmailStoryArgs = { plainText: boolean };

export function EmailPreview({ email, partial, plainText, theme }: EmailPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [tenantId, setTenantId] = useState(() => toTenantId(theme));
  const [output, setOutput] = useState<string | null>(null);
  const [height, setHeight] = useState(0);
  const observerRef = useRef<ResizeObserver | null>(null);

  useEffect(() => () => observerRef.current?.disconnect(), []);

  useEffect(() => {
    const scoped = containerRef.current?.closest<HTMLElement>('[data-tenant]')?.dataset.tenant;
    setTenantId(toTenantId(scoped ?? theme));
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    const element = email(tenantSettings(tenantId));
    const doc = partial ? (
      <Html>
        <Body>{element}</Body>
      </Html>
    ) : (
      element
    );
    render(doc, { plainText }).then((result) => {
      if (!cancelled) {
        setOutput(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [email, partial, plainText, tenantId]);

  const measure = () => {
    const root = iframeRef.current?.contentDocument?.documentElement;
    if (!root) {
      return;
    }
    observerRef.current?.disconnect();
    observerRef.current = new ResizeObserver(() => setHeight(root.offsetHeight));
    observerRef.current.observe(root);
    setHeight(root.offsetHeight);
  };

  return (
    <div ref={containerRef} className="w-full max-w-[600px]">
      {output === null ? null : plainText ? (
        <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
      ) : (
        <iframe
          ref={iframeRef}
          title="Email preview"
          srcDoc={output}
          onLoad={measure}
          className="block w-full border-0"
          style={{ height }}
        />
      )}
    </div>
  );
}

export const emailMeta = (description: string) =>
  ({
    decorators: [withClientQuirksBanner],
    args: { plainText: false },
    argTypes: {
      plainText: {
        control: 'boolean',
        description: 'Show the plain-text version that is sent alongside the HTML.',
      },
    },
    parameters: {
      docs: {
        description: {
          component: `${clientQuirksMarkdown}\n\n${description}`,
        },
      },
    },
  }) satisfies Partial<Meta<EmailStoryArgs>>;

export const emailStory = (
  email: (settings: TenantSettings) => ReactElement,
  options: { partial?: boolean } = {},
): StoryObj<EmailStoryArgs> => ({
  render: ({ plainText }, { globals }) => (
    <EmailPreview
      email={email}
      partial={options.partial}
      plainText={plainText}
      theme={globals.theme}
    />
  ),
});

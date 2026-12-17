import { Unstyled } from '@storybook/addon-docs/blocks';
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

function useComputedValue<T extends HTMLElement>(properties: string[]) {
  const ref = useRef<T>(null);
  const [values, setValues] = useState<string[]>([]);
  const key = properties.join('|');

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const read = () => {
      const style = getComputedStyle(element);
      setValues(key.split('|').map((property) => style.getPropertyValue(property)));
    };

    read();
    document.fonts?.ready.then(read);
    const observer = new MutationObserver(read);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });

    return () => observer.disconnect();
  }, [key]);

  return [ref, values] as const;
}

const rowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(8rem, 12rem) minmax(0, 1fr) minmax(7rem, 11rem)',
  alignItems: 'center',
  gap: 16,
  padding: '8px 0',
  borderBottom: '1px solid var(--border)',
};

const labelStyle: CSSProperties = {
  fontFamily: 'ui-monospace, monospace',
  fontSize: 13,
};

const valueStyle: CSSProperties = {
  fontFamily: 'ui-monospace, monospace',
  fontSize: 12,
  color: 'var(--muted-foreground)',
  wordBreak: 'break-word',
};

export function TokenTable({ children }: { children: ReactNode }) {
  return (
    <Unstyled>
      <div style={{ margin: '16px 0 32px' }}>{children}</div>
    </Unstyled>
  );
}

type SwatchProps = {
  token: string;
  className: string;
  description?: string;
};

export function Swatch({ token, className, description }: SwatchProps) {
  const [ref, [color]] = useComputedValue<HTMLDivElement>(['background-color']);

  return (
    <div style={rowStyle}>
      <div>
        <div style={labelStyle}>{token}</div>
        {description && <div style={valueStyle}>{description}</div>}
      </div>
      <div
        ref={ref}
        className={className}
        style={{ height: 40, borderRadius: 6, boxShadow: 'inset 0 0 0 1px var(--border)' }}
      />
      <div style={valueStyle}>{color}</div>
    </div>
  );
}

type MeasureProps = {
  token: string;
  className: string;
  description?: string;
};

export function SpacingBar({ token, className, description }: MeasureProps) {
  const [ref, [width]] = useComputedValue<HTMLDivElement>(['width']);

  return (
    <div style={rowStyle}>
      <div>
        <div style={labelStyle}>{token}</div>
        {description && <div style={valueStyle}>{description}</div>}
      </div>
      <div>
        <div
          ref={ref}
          className={className}
          style={{ height: 12, background: 'var(--highlight)' }}
        />
      </div>
      <div style={valueStyle}>{width}</div>
    </div>
  );
}

export function RadiusSample({ token, className, description }: MeasureProps) {
  const [ref, [radius]] = useComputedValue<HTMLDivElement>(['border-radius']);

  return (
    <div style={rowStyle}>
      <div>
        <div style={labelStyle}>{token}</div>
        {description && <div style={valueStyle}>{description}</div>}
      </div>
      <div
        ref={ref}
        className={className}
        style={{
          width: 80,
          height: 56,
          border: '2px solid var(--outline)',
          background: 'var(--softblue)',
        }}
      />
      <div style={valueStyle}>{radius}</div>
    </div>
  );
}

type FontSampleProps = MeasureProps & {
  sample?: string;
};

export function FontSample({
  token,
  className,
  description,
  sample = 'Share what you learn',
}: FontSampleProps) {
  const [ref, [family, size, lineHeight]] = useComputedValue<HTMLDivElement>([
    'font-family',
    'font-size',
    'line-height',
  ]);

  return (
    <div style={rowStyle}>
      <div>
        <div style={labelStyle}>{token}</div>
        {description && <div style={valueStyle}>{description}</div>}
      </div>
      <div ref={ref} className={className}>
        {sample}
      </div>
      <div style={valueStyle}>
        {family?.split(',')[0]}
        <br />
        {size} / {lineHeight}
      </div>
    </div>
  );
}

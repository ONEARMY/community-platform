import { useEffect } from 'react';

type TenantColors = {
  name: string;
  primary: string;
  primaryHover: string;
  accent: string;
  accentHover: string;
  secondary?: string;
};

export const tenants = {
  pp: {
    name: 'Precious Plastic',
    primary: '#fee77b',
    primaryHover: '#ffde45',
    accent: '#fee77b',
    accentHover: '#ffde45',
    secondary: '#fff0b4',
  },
  pk: {
    name: 'Project Kamp',
    primary: '#8ab57f',
    primaryHover: 'hsl(108, 25%, 68%)',
    accent: '#8ab57f',
    accentHover: 'hsl(108, 25%, 68%)',
  },
  ff: {
    name: 'Fixing Fashion',
    primary: '#f82f03',
    primaryHover: 'hsl(14, 81%, 63%)',
    accent: '#f82f03',
    accentHover: 'hsl(14, 81%, 63%)',
  },
} satisfies Record<string, TenantColors>;

export const scopedTenantTokens = {
  '--primary': 'var(--color-primary)',
  '--primary-hover': 'var(--color-primary-hover)',
  '--accent': 'var(--color-accent)',
  '--secondary': 'var(--color-brand-secondary, oklch(0.97 0 0))',
};

export type TenantId = keyof typeof tenants;

export const tenantIds = Object.keys(tenants) as TenantId[];

export const defaultTenantId: TenantId = 'pp';

export const tenantToolbarItems = tenantIds.map((id) => ({ value: id, title: tenants[id].name }));

export function toTenantId(value: unknown): TenantId {
  return tenantIds.includes(value as TenantId) ? (value as TenantId) : defaultTenantId;
}

export function getTenantVariables(id: TenantId): Record<string, string> {
  const colors: TenantColors = tenants[id];
  return {
    '--color-primary': colors.primary,
    '--color-primary-hover': colors.primaryHover,
    '--color-accent': colors.accent,
    '--color-accent-hover': colors.accentHover,
    '--color-brand-secondary': colors.secondary ?? 'initial',
  };
}

function toCSSDeclarations(variables: Record<string, string>): string {
  return Object.entries(variables)
    .map(([name, value]) => `${name}: ${value};`)
    .join(' ');
}

function applyTenantVariables(id: TenantId) {
  const styleId = 'theme-variables';
  let styleTag = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = styleId;
    document.head.appendChild(styleTag);
  }
  styleTag.textContent = `:root { ${toCSSDeclarations(getTenantVariables(id))} }`;
}

export function TenantVariables({ tenantId }: { tenantId: TenantId }) {
  useEffect(() => {
    applyTenantVariables(tenantId);
  }, [tenantId]);

  return null;
}

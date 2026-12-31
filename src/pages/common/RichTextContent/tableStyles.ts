import type { ThemeUIStyleObject } from 'theme-ui';

export const tableStyles = {
  'div:has(> table)': {
    marginBottom: '20px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  'th, td': {
    minWidth: '100px',
    padding: '10px',
    border: '1px solid #c8d8ec',
    textAlign: 'left',
    verticalAlign: 'top',
  },
  th: {
    fontWeight: 600,
    backgroundColor: '#f4f8fd',
  },
  'th > :last-child, td > :last-child': {
    marginBottom: 0,
  },
} satisfies ThemeUIStyleObject;

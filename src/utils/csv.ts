export type CsvValue = string | number | boolean | null | undefined;

export const CSV_BYTE_ORDER_MARK = '﻿';

const FORMULA_START = /^[=+\-@]/;
const NEEDS_QUOTES = /[",\r\n]/;

export const toCsvCell = (value: CsvValue) => {
  if (value === null || value === undefined) {
    return '';
  }

  const text = String(value);
  const safe = typeof value === 'string' && FORMULA_START.test(text) ? `'${text}` : text;

  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export const toCsvRow = (values: CsvValue[]) => `${values.map(toCsvCell).join(',')}\r\n`;

export const toCsv = (rows: CsvValue[][]) => CSV_BYTE_ORDER_MARK + rows.map(toCsvRow).join('');

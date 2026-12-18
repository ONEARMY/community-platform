import { describe, expect, it } from 'vitest';
import { CSV_BYTE_ORDER_MARK, toCsv, toCsvCell, toCsvRow } from './csv';

describe('csv', () => {
  it('starts the file with a byte-order mark', () => {
    expect(toCsv([['a']]).startsWith(CSV_BYTE_ORDER_MARK)).toBe(true);
  });

  it('ends each row with CRLF', () => {
    expect(toCsvRow(['a', 'b'])).toBe('a,b\r\n');
  });

  it('leaves blank cells for null and undefined', () => {
    expect(toCsvRow([null, undefined, 0, false])).toBe(',,0,false\r\n');
  });

  it('quotes commas, quotes and line breaks', () => {
    expect(toCsvCell('a,b')).toBe('"a,b"');
    expect(toCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(toCsvCell('line\nbreak')).toBe('"line\nbreak"');
    expect(toCsvCell('line\r\nbreak')).toBe('"line\r\nbreak"');
  });

  it('stops text running as a spreadsheet formula', () => {
    expect(toCsvCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(toCsvCell('+44 123')).toBe("'+44 123");
    expect(toCsvCell('-1')).toBe("'-1");
    expect(toCsvCell('@user')).toBe("'@user");
    expect(toCsvCell('=1,2')).toBe(`"'=1,2"`);
  });

  it('leaves numbers alone', () => {
    expect(toCsvCell(-5)).toBe('-5');
  });
});

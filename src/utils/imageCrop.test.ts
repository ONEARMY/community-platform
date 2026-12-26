import { describe, expect, it } from 'vitest';
import {
  getLargestCrop,
  getUrlCrop,
  moveCrop,
  parseCrop,
  resizeCrop,
  setUrlCrop,
} from './imageCrop';

const crop = { x: 0.1, y: 0.2, width: 0.5, height: 0.25 };

describe('image crop', () => {
  it('keeps the crop in the picture address and replaces an old one', () => {
    const url = setUrlCrop('https://example.com/a.webp?crop=0,0,1,1', crop);

    expect(url).toBe('https://example.com/a.webp?crop=0.1,0.2,0.5,0.25');
    expect(getUrlCrop(url)).toEqual(crop);
    expect(getUrlCrop('https://example.com/a.webp')).toBeNull();
  });

  it.each([null, '', '0,0,1', '0,0,0,1', '0.6,0,0.5,1', '-1,0,1,1', 'a,b,c,d', '0,0,1,1,1'])(
    'ignores the crop %o',
    (value) => {
      expect(parseCrop(value)).toBeNull();
    },
  );

  it('fits the largest crop in tall and wide pictures', () => {
    expect(getLargestCrop(1, 2)).toEqual({ width: 1, height: 0.5 });
    expect(getLargestCrop(4, 2)).toEqual({ width: 0.5, height: 1 });
  });

  it('stays inside the picture', () => {
    expect(moveCrop(crop, 1, -1)).toEqual({ ...crop, x: 0.5, y: 0 });
  });

  it('zooms around the centre', () => {
    expect(resizeCrop({ x: 0, y: 0, width: 1, height: 1 }, 0.5, 0.5)).toEqual({
      x: 0.25,
      y: 0.25,
      width: 0.5,
      height: 0.5,
    });
  });
});

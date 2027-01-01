import type { Tag } from 'oa-shared';

interface ComparableImage {
  blob?: Blob;
  fullPath?: string;
  size?: number;
}

/** Functions used to give as callback to the isEqual prop of form fields.
 *  The isEqual callback is used to determine if a field is dirty.
 */
export const COMPARISONS = {
  textInput: (a: string, b: string): boolean => {
    if (!a && !b) {
      return true;
    }
    return a === b;
  },
  tags: (a: number[] | null, b: number[] | null): boolean => {
    if (!a || !b) {
      return a === b;
    }
    return a.length === b.length && a.every((id, i) => id === b[i]);
  },
  tagsSupabase: (a: Tag, b: Tag): boolean => {
    if (!a && !b) {
      return true; // both null = equal
    }
    return !!a && a?.id === b?.id;
  },
  image: (a?: ComparableImage | null, b?: ComparableImage | null): boolean => {
    // When there was no image and there still isn't one it's not dirty
    if (!a && !b) {
      return true;
    }
    // when there was an image and it's no longer there or the other way around it's dirty
    if ((!a && b) || (!b && a)) {
      return false;
    }
    // When a new image is selected the type is IConvertedFileMeta which has a
    // blob property.
    if ((a && a.blob) || (b && b.blob)) {
      return false;
    }
    // When the image didn't change it's not dirty
    return a?.fullPath === b?.fullPath && a?.size === b?.size;
  },
  step: (a?: unknown[] | null, b?: unknown[] | null): boolean => {
    if (!a && !b) {
      return true;
    }
    if (!a || !b) {
      return false;
    }
    // Only check the number of steps because the individual components of a step will
    // also mark the form as dirty
    return a.length === b.length;
  },
};

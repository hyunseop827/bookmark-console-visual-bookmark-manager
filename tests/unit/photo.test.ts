import { describe, expect, it } from 'vitest';
import { MAX_PHOTO_BYTES, PhotoError, checkPhotoFile, fitWithin } from '../../src/gallery/photo-store';

describe('fitWithin', () => {
  it('shrinks to fit 1280 × 720, keeping the ratio', () => {
    expect(fitWithin(2000, 1000)).toEqual({ width: 1280, height: 640 });
    expect(fitWithin(1000, 2000)).toEqual({ width: 360, height: 720 });
    expect(fitWithin(3840, 2160)).toEqual({ width: 1280, height: 720 });
  });

  it('does not enlarge small images, and keeps at least one pixel', () => {
    expect(fitWithin(100, 100)).toEqual({ width: 100, height: 100 });
    expect(fitWithin(1280, 720)).toEqual({ width: 1280, height: 720 });
    expect(fitWithin(100000, 1)).toEqual({ width: 1280, height: 1 });
  });
});

describe('checkPhotoFile', () => {
  it('takes images up to 20MB', () => {
    expect(() => checkPhotoFile({ type: 'image/png', size: MAX_PHOTO_BYTES })).not.toThrow();
    expect(() => checkPhotoFile({ type: 'image/jpeg', size: 0 })).not.toThrow();
  });

  it('refuses other files and bigger ones', () => {
    expect(() => checkPhotoFile({ type: 'text/plain', size: 10 })).toThrow(new PhotoError('이미지 파일만 올릴 수 있습니다.'));
    expect(() => checkPhotoFile({ type: '', size: 10 })).toThrow('이미지 파일만 올릴 수 있습니다.');
    expect(() => checkPhotoFile({ type: 'image/png', size: MAX_PHOTO_BYTES + 1 })).toThrow('20MB 이하 사진만 올릴 수 있습니다.');
  });
});

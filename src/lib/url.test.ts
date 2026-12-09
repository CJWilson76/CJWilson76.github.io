import { describe, expect, it } from 'vitest';
import { joinBase } from './url';

describe('joinBase', () => {
  it('joins a root base with an absolute path', () => {
    expect(joinBase('/', '/writing/')).toBe('/writing/');
  });

  it('joins a root base with a relative path', () => {
    expect(joinBase('/', 'cv.pdf')).toBe('/cv.pdf');
  });

  it('joins a sub-path base without a trailing slash', () => {
    expect(joinBase('/portfolio', '/writing/')).toBe('/portfolio/writing/');
  });

  it('joins a sub-path base with a trailing slash', () => {
    expect(joinBase('/portfolio/', 'cv.pdf')).toBe('/portfolio/cv.pdf');
  });

  it('keeps the trailing slash for the home path', () => {
    expect(joinBase('/portfolio', '/')).toBe('/portfolio/');
  });
});

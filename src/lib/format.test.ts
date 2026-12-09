import { describe, expect, it } from 'vitest';
import { emphasise, shortDate, longDate } from './format';

describe('emphasise', () => {
  it('wraps an *asterisked* phrase in <em>', () => {
    expect(emphasise('I write about *where tech is going*.')).toBe(
      'I write about <em>where tech is going</em>.',
    );
  });

  it('leaves text without asterisks unchanged', () => {
    expect(emphasise('Plain headline')).toBe('Plain headline');
  });

  it('escapes HTML so config text cannot inject markup', () => {
    expect(emphasise('<script>x</script> & *b*')).toBe(
      '&lt;script&gt;x&lt;/script&gt; &amp; <em>b</em>',
    );
  });

  it("keeps apostrophes readable", () => {
    expect(emphasise("that's")).toBe('that&#39;s');
  });
});

describe('dates', () => {
  const d = new Date('2026-12-02T00:00:00Z');

  it('formats a short date like "Dec 2"', () => {
    expect(shortDate(d)).toBe('Dec 2');
  });

  it('formats a long date like "2 December 2026"', () => {
    expect(longDate(d)).toBe('2 December 2026');
  });
});

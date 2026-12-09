const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape HTML, then turn `*phrase*` into `<em>phrase</em>`. */
export function emphasise(text: string): string {
  const escaped = text.replace(/[&<>"']/g, (c) => ESCAPES[c]);
  return escaped.replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

// Content dates are calendar dates parsed as UTC midnight, so format in UTC
// to avoid showing the previous day in western time zones.
const short = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const long = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** "Dec 2" */
export function shortDate(d: Date): string {
  const parts = Object.fromEntries(short.formatToParts(d).map((p) => [p.type, p.value]));
  return `${parts.month} ${parts.day}`;
}

/** "2 December 2026" */
export function longDate(d: Date): string {
  return long.format(d);
}

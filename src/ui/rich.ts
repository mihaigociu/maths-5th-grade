/**
 * Tiny markup for maths text in quizzes, labels and titles:
 * `{abc}` is a number written with letters, drawn with a bar on top.
 * Everything else is escaped, so it is safe with {@html}.
 */
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function rich(text: string): string {
  return text
    .replace(/[&<>"']/g, (c) => ESC[c]!)
    .replace(/\{([^{}]+)\}/g, '<span class="ov">$1</span>');
}

/** The same text without markup, for aria-labels and page titles. */
export const plain = (text: string): string => text.replace(/\{([^{}]+)\}/g, '$1');

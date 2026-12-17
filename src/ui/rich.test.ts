import { describe, expect, it } from 'vitest';
import { plain, rich } from './rich';

describe('rich', () => {
  it('draws {abc} with a bar and escapes the rest', () => {
    expect(rich('{abc} < 5 & {ba}')).toBe('<span class="ov">abc</span> &lt; 5 &amp; <span class="ov">ba</span>');
    expect(plain('{abc} = 100·a')).toBe('abc = 100·a');
  });
});

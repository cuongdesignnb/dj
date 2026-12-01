import { describe, expect, it } from 'vitest';
import { isConnectionLandWordmark, refineConnectionLandWordmark } from '@/server/media/hero-svg';

// A trimmed copy of the CONNECTION LAND wordmark's structure (the real file is ~80 KB).
const WORDMARK = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 900"><defs>',
  '<radialGradient id="cl-hzg"><stop offset="0" stop-color="#5cccff" stop-opacity=".32"/><stop offset="1" stop-color="#5cccff" stop-opacity="0"/></radialGradient>',
  '<linearGradient id="cl-ch" x1="0" x2="0" y1="0" y2="1"><stop offset=".5" stop-color="#464e55"/></linearGradient>',
  '<linearGradient id="cl-ti" x1="0" x2="1"><stop offset=".45" stop-color="#5ff0ff" stop-opacity=".16"/></linearGradient>',
  '<linearGradient id="cl-ex" x1="0" x2="1"><stop offset="0" stop-color="#2aadc0"/></linearGradient>',
  '<linearGradient id="cl-ed" x1="0" x2="1"><stop offset="0" stop-color="#6feeff"/></linearGradient>',
  '<path id="cl-wf" d="M0 0h10v10z"/><g id="cl-P0"><use href="#cl-G0"/><use href="#cl-F0"/></g>',
  '</defs><g mask="url(#cl-fx)"><g id="cl-lasers" aria-hidden="true"><polygon points="0,0 1,1 2,0"/></g>',
  '<g class="cl-sw"><circle r="170"/></g></g>',
  '<use fill="url(#cl-ch)" fill-opacity=".2" stroke="url(#cl-ed)" stroke-linejoin="round" stroke-opacity=".24" stroke-width="4" href="#cl-wf"/>',
  '</svg>',
].join('');

describe('CONNECTION LAND hero presentation', () => {
  it('recognises only the wordmark', () => {
    expect(isConnectionLandWordmark(WORDMARK)).toBe(true);
    const other = '<svg xmlns="http://www.w3.org/2000/svg"><g id="cl-lasers"/></svg>';
    expect(isConnectionLandWordmark(other)).toBe(false);
    expect(refineConnectionLandWordmark(other)).toBe(other);
  });

  it('softens the light and keeps the word readable', () => {
    const out = refineConnectionLandWordmark(WORDMARK);
    expect(out).toContain('<g id="cl-lasers" opacity=".4"');
    expect(out).toContain('<g class="cl-sw" opacity=".35">');
    expect(out).toContain('<use href="#cl-G0" opacity=".55"/>');
    expect(out).not.toContain('#464e55');
    expect(out).not.toContain('stop-opacity=".32"');
    expect(out).toMatch(/fill-opacity="\.85"[^>]*stroke-opacity="\.8"[^>]*href="#cl-wf"/);
    // Gradient attributes are kept; only the stops change.
    expect(out).toContain('<linearGradient id="cl-ch" x1="0" x2="0" y1="0" y2="1">');
  });

  it('is applied once', () => {
    const once = refineConnectionLandWordmark(WORDMARK);
    expect(refineConnectionLandWordmark(once)).toBe(once);
    expect(once.match(/opacity="\.4"/g)).toHaveLength(1);
  });
});

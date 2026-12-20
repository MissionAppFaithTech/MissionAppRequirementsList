import { describe, expect, it } from 'vitest';
import { ACTIVATION_OFFSET, HEADER_HEIGHT, SCROLL_MARGIN, isPlainClick, scrollBehaviorFor } from './navigation';

describe('header geometry', () => {
  // A jump lands the heading just below the sticky header, and scroll-spy must already count it as
  // current there; otherwise the sidebar highlights the previous section after every jump.
  it.each(Object.entries(SCROLL_MARGIN))('a heading jumped to at %s clears the header and is current', (_, margin) => {
    expect(margin).toBeGreaterThan(HEADER_HEIGHT);
    expect(margin).toBeLessThanOrEqual(ACTIVATION_OFFSET);
  });
});

describe('isPlainClick: which link clicks the page handles itself', () => {
  const plain = { button: 0, defaultPrevented: false, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

  it('handles a plain primary-button click', () => {
    expect(isPlainClick(plain)).toBe(true);
  });

  it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const)(
    'leaves %s+click to the browser (new tab, new window, download)',
    (modifier) => {
      expect(isPlainClick({ ...plain, [modifier]: true })).toBe(false);
    },
  );

  it('leaves middle and right clicks to the browser', () => {
    expect(isPlainClick({ ...plain, button: 1 })).toBe(false);
    expect(isPlainClick({ ...plain, button: 2 })).toBe(false);
  });

  it('ignores a click another handler already took over', () => {
    expect(isPlainClick({ ...plain, defaultPrevented: true })).toBe(false);
  });
});

describe('scrollBehaviorFor: animate short hops only', () => {
  const viewport = 800;

  it('animates a jump within two screens', () => {
    expect(scrollBehaviorFor({ distance: 1500, viewportHeight: viewport, reducedMotion: false })).toBe('smooth');
  });

  it('jumps instantly across two screens or more, so long jumps do not make the reader wait', () => {
    expect(scrollBehaviorFor({ distance: 1600, viewportHeight: viewport, reducedMotion: false })).toBe('auto');
    expect(scrollBehaviorFor({ distance: 40000, viewportHeight: viewport, reducedMotion: false })).toBe('auto');
  });

  it('never animates when the user asked for reduced motion', () => {
    expect(scrollBehaviorFor({ distance: 100, viewportHeight: viewport, reducedMotion: true })).toBe('auto');
  });
});

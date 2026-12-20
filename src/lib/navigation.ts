/**
 * In-page navigation: the header geometry every jump depends on, and the one way to jump.
 *
 * Invariant (tested): HEADER_HEIGHT < SCROLL_MARGIN (every breakpoint) <= ACTIVATION_OFFSET, so a heading
 * reached by a jump sits below the sticky header and scroll-spy already counts it as the current section.
 */

/** Height of the sticky top bar. */
export const HEADER_HEIGHT = 64;

/** Space kept above a heading when it is jumped to (CSS scroll-margin-top), per breakpoint. */
export const SCROLL_MARGIN = { xs: 80, md: 96 } as const;

/** Scroll-spy line: a section counts as current once its top passes this far below the viewport top. */
export const ACTIVATION_OFFSET = 120;

type ClickLike = Pick<MouseEvent, 'button' | 'defaultPrevented' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>;

/** A primary-button click with no modifier that nothing else handled: the only kind the page turns into a jump. */
export function isPlainClick(e: ClickLike): boolean {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/** Smooth only for short hops: a smooth scroll across tens of thousands of pixels just makes the reader wait. */
export function scrollBehaviorFor(jump: {
  distance: number;
  viewportHeight: number;
  reducedMotion: boolean;
}): ScrollBehavior {
  return !jump.reducedMotion && jump.distance < jump.viewportHeight * 2 ? 'smooth' : 'auto';
}

/** Jumps to an anchor: pushes the hash, scrolls (smooth or instant per `scrollBehaviorFor`) and moves keyboard focus. */
export function goToAnchor(anchor: string) {
  const el = document.getElementById(anchor);
  if (!el) return;
  window.history.pushState(null, '', `#${anchor}`);
  el.scrollIntoView({
    behavior: scrollBehaviorFor({
      distance: Math.abs(el.getBoundingClientRect().top),
      viewportHeight: window.innerHeight,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    }),
  });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Scrolls back to the top of the page and moves keyboard focus to `focusId` without scrolling again. */
export function goToTop(focusId: string) {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  document.getElementById(focusId)?.focus({ preventScroll: true });
}

/**
 * Turns plain clicks on in-page links inside `main` (citations, intro links) into `goToAnchor` jumps.
 * Links to anchors that do not exist are left to the browser. Returns the function that removes the listener.
 */
export function interceptInPageLinks(): () => void {
  const onClick = (e: MouseEvent) => {
    if (!isPlainClick(e)) return;
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('main a[href^="#"]');
    const anchor = link?.getAttribute('href')?.slice(1);
    if (!anchor || !document.getElementById(anchor)) return;
    e.preventDefault();
    goToAnchor(anchor);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

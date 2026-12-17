'use client';

import { useEffect, useState } from 'react';

/** Header height plus a little air: a section counts as "current" once its top passes this line. */
const ACTIVATION_OFFSET = 120;

/**
 * Scroll-spy: the last of `anchors` whose element top has scrolled above the activation line.
 * Recomputed on scroll/resize (one rAF per frame), so jumping through links updates it too.
 */
export function useActiveAnchor(anchors: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = anchors.join('|');

  useEffect(() => {
    const ids = key ? key.split('|') : [];
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - ACTIVATION_OFFSET <= 0) current = id;
        else break;
      }
      setActive(current ?? ids[0] ?? null);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [key]);

  return active;
}

/** Scrolls to an anchor, updates the URL hash and moves keyboard focus to it. */
export function goToAnchor(anchor: string) {
  const el = document.getElementById(anchor);
  if (!el) return;
  window.history.pushState(null, '', `#${anchor}`);
  // Animate short hops only: a smooth scroll across tens of thousands of pixels just makes the reader wait.
  const distance = Math.abs(el.getBoundingClientRect().top);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: !reduced && distance < window.innerHeight * 2 ? 'smooth' : 'auto' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

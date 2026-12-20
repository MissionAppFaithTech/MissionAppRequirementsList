'use client';

import { useEffect, useState } from 'react';
import { ACTIVATION_OFFSET } from './navigation';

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

import { useEffect } from 'react';

function findScrollableAncestor(target) {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const isScrollable =
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2;
    if (isScrollable) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

/**
 * Inverts mouse wheel / trackpad vertical scroll direction smoothly:
 * scrolling UP moves the page DOWN, scrolling DOWN moves the page UP.
 * Respects nested scrollable modals/drawers and form inputs.
 */
export function useInvertedScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let rafId = null;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const animate = () => {
      const max = maxScroll();
      targetY = Math.max(0, Math.min(max, targetY));
      const diff = targetY - currentY;

      if (Math.abs(diff) < 0.6) {
        currentY = targetY;
        window.scrollTo({ top: targetY, behavior: 'instant' });
        rafId = null;
        return;
      }

      currentY += diff * 0.22;
      window.scrollTo({ top: currentY, behavior: 'instant' });
      rafId = window.requestAnimationFrame(animate);
    };

    const syncFromExternal = () => {
      if (!rafId) {
        targetY = window.scrollY;
        currentY = window.scrollY;
      }
    };

    const onWheel = (event) => {
      // Allow zoom (Ctrl+wheel) or horizontal trackpad swipe
      if (event.ctrlKey || event.metaKey) return;
      if (Math.abs(event.deltaY) < 0.01) return;

      // Do not hijack scroll inside scrollable modals, drawers, or textareas
      if (findScrollableAncestor(event.target)) return;

      event.preventDefault();

      let deltaPx = event.deltaY;
      if (event.deltaMode === 1) deltaPx *= 36;
      else if (event.deltaMode === 2) deltaPx *= window.innerHeight;

      // Inverted direction: deltaY < 0 (scroll up) => move page down (+delta)
      const invertedDelta = -deltaPx;

      if (reduceMotion) {
        window.scrollBy({ top: invertedDelta, behavior: 'instant' });
        return;
      }

      if (!rafId) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(maxScroll(), targetY + invertedDelta));

      if (!rafId) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', syncFromExternal, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', syncFromExternal);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);
}

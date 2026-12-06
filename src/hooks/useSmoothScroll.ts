import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function findScrollableAncestor(target: EventTarget | null, deltaY: number): HTMLElement | null {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      const atTop = node.scrollTop <= 0 && deltaY < 0;
      const atBottom =
        node.scrollTop + node.clientHeight >= node.scrollHeight - 1 && deltaY > 0;
      if (!atTop && !atBottom) {
        return node;
      }
    }
    node = node.parentElement;
  }
  return null;
}

/**
 * Subtle, responsive wheel-scroll smoothing for fine-pointer desktop devices.
 * Preserves 100% native touch scrolling on Android/mobile, respects reduced motion,
 * and yields immediately to GSAP ScrollToPlugin navigation or inner scrollables.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');

    if (reducedMotionQuery.matches || !finePointerQuery.matches) {
      return;
    }

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let isAnimating = false;
    let lastTime = performance.now();

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopAnimation = () => {
      isAnimating = false;
    };

    const tick = () => {
      if (!isAnimating) return;

      if (gsap.isTweening(window)) {
        currentY = window.scrollY;
        targetY = currentY;
        stopAnimation();
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Controlled, snappy exponential deceleration (no floaty lag)
      const alpha = 1 - Math.exp(-dt * 12.5);
      currentY += (targetY - currentY) * alpha;

      if (Math.abs(targetY - currentY) <= 0.45) {
        currentY = targetY;
        window.scrollTo(0, Math.round(currentY));
        ScrollTrigger.update();
        stopAnimation();
        return;
      }

      window.scrollTo(0, currentY);
      ScrollTrigger.update();
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      if (gsap.isTweening(window)) return;

      // Allow inner scrollable panels (e.g. code editors) to scroll natively
      if (findScrollableAncestor(event.target, event.deltaY)) {
        return;
      }

      event.preventDefault();

      let delta = event.deltaY;
      if (event.deltaMode === 1) delta *= 16;
      else if (event.deltaMode === 2) delta *= window.innerHeight;

      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = currentY;
        lastTime = performance.now();
        isAnimating = true;
      }

      targetY = Math.max(0, Math.min(getMaxScroll(), targetY + delta));
    };

    const onNativeScroll = () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = currentY;
      }
    };

    const onPreferenceChange = () => {
      if (reducedMotionQuery.matches || !finePointerQuery.matches) {
        stopAnimation();
      }
    };

    gsap.ticker.add(tick);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    reducedMotionQuery.addEventListener('change', onPreferenceChange);
    finePointerQuery.addEventListener('change', onPreferenceChange);

    return () => {
      stopAnimation();
      gsap.ticker.remove(tick);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      reducedMotionQuery.removeEventListener('change', onPreferenceChange);
      finePointerQuery.removeEventListener('change', onPreferenceChange);
    };
  }, []);
}

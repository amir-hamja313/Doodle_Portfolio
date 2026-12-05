import { useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { AvatarIdleSvg } from './AvatarIdleSvg';

const HELLO_FRAMES = [
  '/assets/hello-light-01.svg',
  '/assets/hello-light-02.svg',
  '/assets/hello-light-03.svg',
  '/assets/hello-light-04.svg',
  '/assets/hello-light-05.svg',
] as const;

const FRAME_INTERVAL_MS = 135;
const SVG_VIEWBOX_SIZE = 1254;
const LEFT_EYE_CENTER = { x: 508, y: 554 };
const RIGHT_EYE_CENTER = { x: 672, y: 520 };
const MIN_PUPIL_OFFSET_X = -38;
const MAX_PUPIL_OFFSET_X = 10;
const TRACKING_RADIUS = 380;

function mapHorizontalOffset(norm: number): number {
  return norm < 0 ? norm * Math.abs(MIN_PUPIL_OFFSET_X) : norm * MAX_PUPIL_OFFSET_X;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

interface DoodleAvatarProps {
  trackingContainerRef: React.RefObject<HTMLElement | null>;
}

export function DoodleAvatar({ trackingContainerRef }: DoodleAvatarProps) {
  const clipPrefix = useId().replace(/:/g, '');
  const stageRef = useRef<HTMLButtonElement>(null);
  const leftPupilRef = useRef<SVGGElement>(null);
  const rightPupilRef = useRef<SVGGElement>(null);

  const [isGreeting, setIsGreeting] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  const quickMoveRef = useRef<{
    leftX: gsap.QuickToFunc;
    leftY: gsap.QuickToFunc;
    leftScaleY: gsap.QuickToFunc;
    rightX: gsap.QuickToFunc;
    rightY: gsap.QuickToFunc;
    rightScaleY: gsap.QuickToFunc;
  } | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion || !leftPupilRef.current || !rightPupilRef.current) {
        quickMoveRef.current = null;
        if (leftPupilRef.current) gsap.set(leftPupilRef.current, { x: 0, y: 0, scaleY: 1 });
        if (rightPupilRef.current) gsap.set(rightPupilRef.current, { x: 0, y: 0, scaleY: 1 });
        return;
      }

      gsap.set(leftPupilRef.current, { svgOrigin: '508 530' });
      gsap.set(rightPupilRef.current, { svgOrigin: '672 494' });

      const tweenVars: gsap.TweenVars = {
        duration: 0.28,
        ease: 'power3.out',
      };

      quickMoveRef.current = {
        leftX: gsap.quickTo(leftPupilRef.current, 'x', tweenVars),
        leftY: gsap.quickTo(leftPupilRef.current, 'y', tweenVars),
        leftScaleY: gsap.quickTo(leftPupilRef.current, 'scaleY', tweenVars),
        rightX: gsap.quickTo(rightPupilRef.current, 'x', tweenVars),
        rightY: gsap.quickTo(rightPupilRef.current, 'y', tweenVars),
        rightScaleY: gsap.quickTo(rightPupilRef.current, 'scaleY', tweenVars),
      };

      return () => {
        quickMoveRef.current = null;
      };
    },
    { scope: stageRef, dependencies: [prefersReducedMotion] },
  );

  useEffect(() => {
    if (!isGreeting || prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % HELLO_FRAMES.length);
    }, FRAME_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isGreeting, prefersReducedMotion]);

  const resetPupils = () => {
    if (!quickMoveRef.current) return;
    quickMoveRef.current.leftX(0);
    quickMoveRef.current.leftY(0);
    quickMoveRef.current.leftScaleY(1);
    quickMoveRef.current.rightX(0);
    quickMoveRef.current.rightY(0);
    quickMoveRef.current.rightScaleY(1);
  };

  useEffect(() => {
    const container = trackingContainerRef.current;
    if (!container || prefersReducedMotion) return;

    const handleContainerPointerMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === 'touch' || !stageRef.current || !quickMoveRef.current) {
        return;
      }

      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const svgX = ((event.clientX - rect.left) / rect.width) * SVG_VIEWBOX_SIZE;
      const svgY = ((event.clientY - rect.top) / rect.height) * SVG_VIEWBOX_SIZE;

      const leftNormX = clamp((svgX - LEFT_EYE_CENTER.x) / TRACKING_RADIUS, -1, 1);
      const leftNormY = clamp((svgY - LEFT_EYE_CENTER.y) / TRACKING_RADIUS, -1, 1);
      const rightNormX = clamp((svgX - RIGHT_EYE_CENTER.x) / TRACKING_RADIUS, -1, 1);
      const rightNormY = clamp((svgY - RIGHT_EYE_CENTER.y) / TRACKING_RADIUS, -1, 1);

      const leftDx = mapHorizontalOffset(leftNormX);
      const rightDx = mapHorizontalOffset(rightNormX);

      // Follow the downward slope of each eyelash toward the left while staying locked to the lash line.
      const leftSlopeY = leftNormX < 0 ? Math.abs(leftNormX) * 9 : 0;
      const rightSlopeY = rightNormX < 0 ? Math.abs(rightNormX) * 7 : 0;

      const leftDy = leftSlopeY + (leftNormY > 0 ? leftNormY * 2 : 0);
      const rightDy = rightSlopeY + (rightNormY > 0 ? rightNormY * 2 : 0);

      const leftScaleY = 1 + leftNormY * 0.1;
      const rightScaleY = 1 + rightNormY * 0.1;

      quickMoveRef.current.leftX(leftDx);
      quickMoveRef.current.leftY(leftDy);
      quickMoveRef.current.leftScaleY(leftScaleY);
      quickMoveRef.current.rightX(rightDx);
      quickMoveRef.current.rightY(rightDy);
      quickMoveRef.current.rightScaleY(rightScaleY);
    };

    const handleContainerPointerLeave = () => {
      if (!quickMoveRef.current) return;
      quickMoveRef.current.leftX(0);
      quickMoveRef.current.leftY(0);
      quickMoveRef.current.leftScaleY(1);
      quickMoveRef.current.rightX(0);
      quickMoveRef.current.rightY(0);
      quickMoveRef.current.rightScaleY(1);
    };

    container.addEventListener('pointermove', handleContainerPointerMove);
    container.addEventListener('pointerleave', handleContainerPointerLeave);

    return () => {
      container.removeEventListener('pointermove', handleContainerPointerMove);
      container.removeEventListener('pointerleave', handleContainerPointerLeave);
    };
  }, [trackingContainerRef, prefersReducedMotion]);

  const handleStagePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || event.pointerType === 'touch') return;
    setFrameIndex(0);
    setIsGreeting(true);
  };

  const handleStagePointerLeave = () => {
    setIsGreeting(false);
    setFrameIndex(0);
  };

  const handleFocus = () => {
    if (prefersReducedMotion) return;
    setFrameIndex(0);
    setIsGreeting(true);
  };

  const handleBlur = () => {
    setIsGreeting(false);
    setFrameIndex(0);
    resetPupils();
  };

  const showHelloLoop = isGreeting && !prefersReducedMotion;

  return (
    <div className="hero-visual">
      <svg
        className="hero-doodle hero-doodle--star"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M16 3 C16.6 11, 21 15.4, 29 16 C21 16.6, 16.6 21, 16 29 C15.4 21, 11 16.6, 3 16 C11 15.4, 15.4 11, 16 3 Z"
          fill="currentColor"
        />
      </svg>

      <button
        ref={stageRef}
        type="button"
        className="avatar-stage"
        aria-label="Hand-drawn developer avatar wearing glasses, hoodie, and headphones. Hover or focus to wave hello."
        onPointerEnter={handleStagePointerEnter}
        onPointerLeave={handleStagePointerLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        <AvatarIdleSvg
          className={`avatar-stage__svg${showHelloLoop ? ' is-hidden' : ''}`}
          clipPrefix={clipPrefix}
          leftPupilRef={leftPupilRef}
          rightPupilRef={rightPupilRef}
        />

        {HELLO_FRAMES.map((src, index) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            decoding="async"
            className={`avatar-stage__frame${
              showHelloLoop && index === frameIndex ? ' is-active' : ''
            }`}
          />
        ))}
      </button>
      <div className="avatar-caption-row" aria-hidden="true">
        <p className="avatar-caption">
          {showHelloLoop ? 'hello!' : 'hover to say hi'}
        </p>
        <svg
          className="hero-doodle hero-doodle--arrow"
          viewBox="0 0 28 24"
          fill="none"
        >
          <path
            d="M4 20 C12 18, 18 12, 20 4 M14 7 L20 3 L23 10"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

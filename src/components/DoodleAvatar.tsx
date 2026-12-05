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
const LEFT_EYE_CENTER = { x: 490, y: 558 };
const RIGHT_EYE_CENTER = { x: 662, y: 522 };
const MAX_PUPIL_OFFSET_X = 10;
const MAX_PUPIL_OFFSET_Y = 7;
const TRACKING_RADIUS = 260;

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

export function DoodleAvatar() {
  const clipPrefix = useId().replace(/:/g, '');
  const areaRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);
  const leftPupilRef = useRef<SVGGElement>(null);
  const rightPupilRef = useRef<SVGGElement>(null);

  const [isGreeting, setIsGreeting] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  const quickMoveRef = useRef<{
    leftX: gsap.QuickToFunc;
    leftY: gsap.QuickToFunc;
    rightX: gsap.QuickToFunc;
    rightY: gsap.QuickToFunc;
  } | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion || !leftPupilRef.current || !rightPupilRef.current) {
        quickMoveRef.current = null;
        if (leftPupilRef.current) gsap.set(leftPupilRef.current, { x: 0, y: 0 });
        if (rightPupilRef.current) gsap.set(rightPupilRef.current, { x: 0, y: 0 });
        return;
      }

      const tweenVars: gsap.TweenVars = {
        duration: 0.28,
        ease: 'power3.out',
      };

      quickMoveRef.current = {
        leftX: gsap.quickTo(leftPupilRef.current, 'x', tweenVars),
        leftY: gsap.quickTo(leftPupilRef.current, 'y', tweenVars),
        rightX: gsap.quickTo(rightPupilRef.current, 'x', tweenVars),
        rightY: gsap.quickTo(rightPupilRef.current, 'y', tweenVars),
      };

      return () => {
        quickMoveRef.current = null;
      };
    },
    { scope: areaRef, dependencies: [prefersReducedMotion] },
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
    quickMoveRef.current.rightX(0);
    quickMoveRef.current.rightY(0);
  };

  const handleAreaPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (
      prefersReducedMotion ||
      event.pointerType === 'touch' ||
      !stageRef.current ||
      !quickMoveRef.current
    ) {
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const svgX = ((event.clientX - rect.left) / rect.width) * SVG_VIEWBOX_SIZE;
    const svgY = ((event.clientY - rect.top) / rect.height) * SVG_VIEWBOX_SIZE;

    const leftDx =
      clamp((svgX - LEFT_EYE_CENTER.x) / TRACKING_RADIUS, -1, 1) * MAX_PUPIL_OFFSET_X;
    const leftDy =
      clamp((svgY - LEFT_EYE_CENTER.y) / TRACKING_RADIUS, -1, 1) * MAX_PUPIL_OFFSET_Y;

    const rightDx =
      clamp((svgX - RIGHT_EYE_CENTER.x) / TRACKING_RADIUS, -1, 1) * MAX_PUPIL_OFFSET_X;
    const rightDy =
      clamp((svgY - RIGHT_EYE_CENTER.y) / TRACKING_RADIUS, -1, 1) * MAX_PUPIL_OFFSET_Y;

    quickMoveRef.current.leftX(leftDx);
    quickMoveRef.current.leftY(leftDy);
    quickMoveRef.current.rightX(rightDx);
    quickMoveRef.current.rightY(rightDy);
  };

  const handleAreaPointerLeave = () => {
    setIsGreeting(false);
    setFrameIndex(0);
    resetPupils();
  };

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
    <div
      ref={areaRef}
      className="hero-visual"
      onPointerMove={handleAreaPointerMove}
      onPointerLeave={handleAreaPointerLeave}
    >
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
      <p className="avatar-caption" aria-hidden="true">
        {showHelloLoop ? 'hello!' : 'hover to say hi'}
      </p>
    </div>
  );
}

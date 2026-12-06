import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  INSPECTOR_BY_LAYER,
  SNEAKER_ASSETS,
  SNEAKER_LAYERS,
  type SneakerLayerId,
} from '../../data/designVariations';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

const ALL_VISIBLE_LAYERS: SneakerLayerId[] = [
  'frame',
  'header',
  'background',
  'clouds',
  'typography',
  'sneaker',
  'controls',
];

export function DesignEditor() {
  const reducedMotion = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const cloudsRef = useRef<HTMLDivElement>(null);
  const typographyRef = useRef<HTMLDivElement>(null);
  const sneakerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Partial<Record<SneakerLayerId, HTMLLIElement | null>>>({});

  const hasStartedRef = useRef(false);

  const [isVisible, setIsVisible] = useState(false);
  const [activeTool, setActiveTool] = useState<'move' | 'frame' | 'text'>('move');
  const [stepLabel, setStepLabel] = useState('Cloud Sneaker Hero');
  const [visibleLayers, setVisibleLayers] = useState<SneakerLayerId[]>(['frame']);
  const [selectedLayer, setSelectedLayer] = useState<SneakerLayerId | null>('frame');
  const [showGuides, setShowGuides] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && !hasStartedRef.current) {
          setIsVisible(true);
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!reducedMotion) return;
    hasStartedRef.current = true;
    if (cursorRef.current) {
      gsap.set(cursorRef.current, { opacity: 0 });
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !isVisible || hasStartedRef.current) return;
    hasStartedRef.current = true;

    let cancelled = false;
    const timers = new Set<number>();

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        if (ms <= 0) {
          resolve();
          return;
        }
        const id = window.setTimeout(() => {
          timers.delete(id);
          resolve();
        }, ms);
        timers.add(id);
      });

    const moveCursorTo = (
      el: HTMLElement | null,
      offsetX = 0.5,
      offsetY = 0.5,
      duration = 0.52,
    ) => {
      const root = rootRef.current;
      const cursor = cursorRef.current;
      if (!root || !cursor || !el) return;

      const rootRect = root.getBoundingClientRect();
      const targetRect = el.getBoundingClientRect();
      const destX = targetRect.left - rootRect.left + targetRect.width * offsetX;
      const destY = targetRect.top - rootRect.top + targetRect.height * offsetY;

      gsap.to(cursor, {
        x: destX,
        y: destY,
        opacity: 1,
        duration,
        ease: 'power2.inOut',
      });
    };

    const run = async () => {
      const root = rootRef.current;
      const cursor = cursorRef.current;
      if (root && cursor) {
        gsap.set(cursor, {
          x: root.clientWidth * 0.45,
          y: root.clientHeight * 0.55,
          opacity: 0,
        });
      }

      // Initialize staged elements hidden before progressive creation
      if (headerRef.current) gsap.set(headerRef.current, { opacity: 0, y: -14 });
      if (heroBgRef.current) gsap.set(heroBgRef.current, { opacity: 0 });
      if (cloudsRef.current) gsap.set(cloudsRef.current, { opacity: 0, scale: 1.06 });
      if (typographyRef.current) gsap.set(typographyRef.current, { opacity: 0, y: 18, scale: 0.94 });
      if (sneakerRef.current) {
        gsap.set(sneakerRef.current, { opacity: 0, scale: 0.62, rotation: -18, y: 24 });
      }
      if (controlsRef.current) gsap.set(controlsRef.current, { opacity: 0, y: 12 });

      await wait(450);
      if (cancelled) return;

      // 1. Header: X logo, nav links, search & shopping bag
      setStepLabel('1/6 · Header Navigation');
      setActiveTool('frame');
      moveCursorTo(frameRef.current, 0.5, 0.1, 0.5);
      await wait(520);
      if (cancelled) return;

      setVisibleLayers((prev) => (prev.includes('header') ? prev : [...prev, 'header']));
      setSelectedLayer('header');
      setActiveTool('move');
      if (headerRef.current) {
        gsap.to(headerRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
        });
      }
      await wait(850);
      if (cancelled) return;

      // 2. Hero background: rich orange sunset gradient
      setStepLabel('2/6 · Hero Orange Gradient');
      moveCursorTo(frameRef.current, 0.5, 0.48, 0.55);
      await wait(560);
      if (cancelled) return;

      setVisibleLayers((prev) =>
        prev.includes('background') ? prev : [...prev, 'background'],
      );
      setSelectedLayer('background');
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          opacity: 1,
          duration: 0.75,
          ease: 'power2.out',
        });
      }
      await wait(900);
      if (cancelled) return;

      // 3. Clouds: import and position cloud PNG behind other elements
      setStepLabel('3/6 · Sunset Cloud Pack');
      moveCursorTo(layerRefs.current.clouds ?? frameRef.current, 0.5, 0.5, 0.55);
      await wait(500);
      if (cancelled) return;

      setVisibleLayers((prev) => (prev.includes('clouds') ? prev : [...prev, 'clouds']));
      setSelectedLayer('clouds');
      setShowGuides(true);
      moveCursorTo(frameRef.current, 0.42, 0.62, 0.55);
      if (cloudsRef.current) {
        gsap.to(cloudsRef.current, {
          opacity: 0.94,
          scale: 1,
          duration: 0.85,
          ease: 'power2.out',
        });
      }
      await wait(950);
      if (cancelled) return;
      setShowGuides(false);

      // 4. Typography: CLOUD headline, EARTHQUAKE label, ESSENTIAL MEN'S SHOE
      setStepLabel('4/6 · Hero Typography');
      setActiveTool('text');
      moveCursorTo(frameRef.current, 0.5, 0.42, 0.5);
      await wait(520);
      if (cancelled) return;

      setVisibleLayers((prev) =>
        prev.includes('typography') ? prev : [...prev, 'typography'],
      );
      setSelectedLayer('typography');
      setShowGuides(true);
      if (typographyRef.current) {
        gsap.to(typographyRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          ease: 'power3.out',
        });
      }
      await wait(1000);
      if (cancelled) return;
      setShowGuides(false);
      setActiveTool('move');

      // 5. Sneaker: import, scale, and rotate shoe PNG overlapping headline
      setStepLabel('5/6 · Sneaker Composition');
      moveCursorTo(frameRef.current, 0.52, 0.56, 0.55);
      await wait(520);
      if (cancelled) return;

      setVisibleLayers((prev) => (prev.includes('sneaker') ? prev : [...prev, 'sneaker']));
      setSelectedLayer('sneaker');
      setShowGuides(true);
      if (sneakerRef.current) {
        gsap.to(sneakerRef.current, {
          opacity: 1,
          scale: 1,
          rotation: -6,
          y: 0,
          duration: 0.95,
          ease: 'power3.out',
        });
      }
      await wait(1150);
      if (cancelled) return;
      setShowGuides(false);

      // 6. Buttons: Explore Now CTA, bottom play button, and subtle curved line
      setStepLabel('6/6 · CTA & Play Controls');
      moveCursorTo(frameRef.current, 0.78, 0.6, 0.52);
      await wait(520);
      if (cancelled) return;

      setVisibleLayers((prev) =>
        prev.includes('controls') ? prev : [...prev, 'controls'],
      );
      setSelectedLayer('controls');
      setShowGuides(true);
      if (controlsRef.current) {
        gsap.to(controlsRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power2.out',
        });
      }
      await wait(950);
      if (cancelled) return;
      setShowGuides(false);

      // Finalize: deselect all, hide handles & cursor permanently
      setStepLabel('Completed Design');
      setSelectedLayer(null);
      setIsComplete(true);
      if (cursorRef.current) {
        gsap.to(cursorRef.current, {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
        });
      }
    };

    void run();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, [isVisible, reducedMotion]);

  const effectiveVisible = reducedMotion ? ALL_VISIBLE_LAYERS : visibleLayers;
  const effectiveSelected = reducedMotion ? null : selectedLayer;
  const effectiveGuides = reducedMotion ? false : showGuides;
  const effectiveStepLabel = reducedMotion ? 'Completed Design' : stepLabel;
  const effectiveComplete = reducedMotion || isComplete;

  const inspector = INSPECTOR_BY_LAYER[effectiveSelected ?? 'frame'];

  const renderHandles = (layer: SneakerLayerId) =>
    effectiveSelected === layer ? (
      <div className="design-handles" aria-hidden="true">
        <span className="design-handle design-handle--tl" />
        <span className="design-handle design-handle--tr" />
        <span className="design-handle design-handle--bl" />
        <span className="design-handle design-handle--br" />
      </div>
    ) : null;

  return (
    <div
      ref={rootRef}
      className={`design-editor${effectiveComplete ? ' is-complete' : ''}`}
      aria-label="Design editor session recreating the orange sneaker landing page"
    >
      {/* Top Toolbar */}
      <div className="design-toolbar">
        <div className="design-toolbar__tools" aria-hidden="true">
          <span className={`design-tool-btn${activeTool === 'move' ? ' is-active' : ''}`}>V</span>
          <span className={`design-tool-btn${activeTool === 'frame' ? ' is-active' : ''}`}>F</span>
          <span className={`design-tool-btn${activeTool === 'text' ? ' is-active' : ''}`}>T</span>
        </div>

        <div className="design-toolbar__file">
          <span>cloud-sneaker-landing.fig</span>
          <span className="design-toolbar__variant">{effectiveStepLabel}</span>
        </div>

        <div className="design-toolbar__zoom">100%</div>
      </div>

      {/* Main Editor Workspace */}
      <div className="design-workspace">
        {/* Left Layers Panel */}
        <aside className="design-sidebar design-sidebar--left" aria-label="Layers">
          <div className="design-panel-title">Layers</div>
          <ul className="design-layers-list">
            {SNEAKER_LAYERS.map((layer) => {
              const isCreated = effectiveVisible.includes(layer.id);
              return (
                <li
                  key={layer.id}
                  ref={(el) => {
                    layerRefs.current[layer.id] = el;
                  }}
                  className={`design-layer-item${effectiveSelected === layer.id ? ' is-selected' : ''}${!isCreated ? ' is-pending' : ''}`}
                >
                  <span className="design-layer-item__kind">{layer.kind}</span>
                  <span>{layer.name}</span>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Central Canvas */}
        <div className="design-canvas">
          <div
            ref={frameRef}
            className={`sneaker-artboard${effectiveSelected === 'frame' ? ' is-selected' : ''}`}
          >
            {renderHandles('frame')}

            {/* Alignment Guides */}
            {effectiveGuides && (
              <div className="design-guides" aria-hidden="true">
                <span className="design-guide design-guide--v" />
                <span className="design-guide design-guide--h" />
              </div>
            )}

            {/* 1. Header Navigation */}
            <header
              ref={headerRef}
              className={`sneaker-nav${effectiveSelected === 'header' ? ' is-selected' : ''}`}
              style={{ opacity: reducedMotion || effectiveVisible.includes('header') ? undefined : 0 }}
            >
              {renderHandles('header')}
              <span className="sneaker-nav__logo" aria-label="X brand mark">
                X
              </span>
              <nav className="sneaker-nav__links" aria-label="Store navigation">
                <span>NEW RELEASES</span>
                <span>MEN</span>
                <span>WOMEN</span>
                <span>KIDS</span>
                <span>CUSTOMIZE</span>
              </nav>
              <div className="sneaker-nav__actions" aria-hidden="true">
                <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <circle cx="9" cy="9" r="5.5" />
                  <line x1="13.2" y1="13.2" x2="17" y2="17" />
                </svg>
                <span className="sneaker-bag-icon">
                  <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M5 7h10l1 10H4L5 7z" />
                    <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />
                  </svg>
                  <span className="sneaker-bag-badge">1</span>
                </span>
              </div>
            </header>

            {/* Hero Stage */}
            <div
              className={`sneaker-hero${effectiveSelected === 'background' ? ' is-selected' : ''}`}
            >
              {renderHandles('background')}

              {/* 2. Rich Orange Gradient */}
              <div
                ref={heroBgRef}
                className="sneaker-hero__bg"
                style={{
                  opacity: reducedMotion || effectiveVisible.includes('background') ? undefined : 0,
                }}
              />

              {/* 3. Clouds PNG behind typography and sneaker */}
              <div
                ref={cloudsRef}
                className={`sneaker-clouds${effectiveSelected === 'clouds' ? ' is-selected' : ''}`}
                style={{
                  opacity: reducedMotion ? 0.94 : effectiveVisible.includes('clouds') ? undefined : 0,
                }}
              >
                {renderHandles('clouds')}
                <img
                  src={SNEAKER_ASSETS.cloudsSrc}
                  alt=""
                  className="sneaker-clouds__img"
                />
              </div>

              {/* 4. Typography: CLOUD, EARTHQUAKE, ESSENTIAL MEN'S SHOE */}
              <div
                ref={typographyRef}
                className={`sneaker-type${effectiveSelected === 'typography' ? ' is-selected' : ''}`}
                style={{
                  opacity: reducedMotion || effectiveVisible.includes('typography') ? undefined : 0,
                }}
              >
                {renderHandles('typography')}
                <span className="sneaker-type__eyebrow">ESSENTIAL MEN&apos;S SHOE</span>
                <div className="sneaker-type__lockup">
                  <span className="sneaker-type__cloud">CLOUD</span>
                  <span className="sneaker-type__sub">EARTHQUAKE</span>
                </div>
              </div>

              {/* 5. Sneaker PNG overlapping headline */}
              <div
                ref={sneakerRef}
                className={`sneaker-shoe${effectiveSelected === 'sneaker' ? ' is-selected' : ''}`}
                style={{
                  opacity: reducedMotion || effectiveVisible.includes('sneaker') ? undefined : 0,
                  transform: reducedMotion ? 'rotate(-6deg)' : undefined,
                }}
              >
                {renderHandles('sneaker')}
                <img
                  src={SNEAKER_ASSETS.sneakerSrc}
                  alt="Orange and cream athletic sneaker"
                  className="sneaker-shoe__img"
                />
              </div>

              {/* 6. Explore Now CTA, curved bottom line, and play button */}
              <div
                ref={controlsRef}
                className={`sneaker-controls${effectiveSelected === 'controls' ? ' is-selected' : ''}`}
                style={{
                  opacity: reducedMotion || effectiveVisible.includes('controls') ? undefined : 0,
                }}
              >
                {renderHandles('controls')}
                <span className="sneaker-cta">
                  <span>Explore Now</span>
                  <span className="sneaker-cta__arrow" aria-hidden="true">
                    →
                  </span>
                </span>

                <svg
                  className="sneaker-arc"
                  viewBox="0 0 800 80"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 40 20 Q 400 72 760 20"
                    fill="none"
                    stroke="rgba(255, 236, 218, 0.42)"
                    strokeWidth="1.5"
                  />
                </svg>

                <span className="sneaker-play" aria-label="Play showcase">
                  <svg viewBox="0 0 16 16" width="11" height="11" fill="currentColor">
                    <path d="M5 3.2l8 4.8-8 4.8V3.2z" />
                  </svg>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Properties Inspector */}
        <aside className="design-sidebar design-sidebar--right" aria-label="Properties">
          <div className="design-panel-title">
            {effectiveSelected ? inspector.label : 'Canvas'}
          </div>

          <div className="design-prop-grid">
            <div className="design-prop-cell">
              <span>X</span>
              <strong>{inspector.x}</strong>
            </div>
            <div className="design-prop-cell">
              <span>Y</span>
              <strong>{inspector.y}</strong>
            </div>
            <div className="design-prop-cell">
              <span>W</span>
              <strong>{inspector.w}</strong>
            </div>
            <div className="design-prop-cell">
              <span>H</span>
              <strong>{inspector.h}</strong>
            </div>
          </div>

          <div className="design-prop-section">
            <span className="design-prop-label">Transform</span>
            <div className="design-prop-row">
              <span>Rotation</span>
              <strong>{inspector.rotation}</strong>
            </div>
            <div className="design-prop-row">
              <span>Radius</span>
              <strong>{inspector.radius}px</strong>
            </div>
            <div className="design-prop-row">
              <span>Opacity</span>
              <strong>{inspector.opacity}</strong>
            </div>
          </div>

          <div className="design-prop-section">
            <span className="design-prop-label">Typography</span>
            <div className="design-prop-row">
              <span>Size</span>
              <strong>{inspector.fontSize}</strong>
            </div>
            <div className="design-prop-row">
              <span>Weight</span>
              <strong>{inspector.fontWeight}</strong>
            </div>
          </div>

          <div className="design-prop-section">
            <span className="design-prop-label">Fill</span>
            <div className="design-prop-swatch-row">
              <span
                className="design-prop-swatch"
                style={{ background: inspector.fill }}
                aria-hidden="true"
              />
              <span>{inspector.fillLabel}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Simulated Figma Cursor */}
      <div ref={cursorRef} className="design-cursor" aria-hidden="true">
        <svg viewBox="0 0 20 24" width="18" height="22" fill="none">
          <path
            d="M3 2L17 12.5L10.2 13.6L13.4 20.5L10.7 21.8L7.5 14.9L3 18.8V2Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

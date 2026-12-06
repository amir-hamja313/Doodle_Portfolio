import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  DESIGN_VARIATIONS,
  INITIAL_LOGIN_STATE,
  type LoginVariation,
  type SelectedLayerId,
} from '../../data/designVariations';

interface InspectorState {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: string;
  fontWeight: string;
  radius: number;
  gap: number;
  fill: string;
}

const LAYERS: Array<{ id: Exclude<SelectedLayerId, null>; name: string; kind: string }> = [
  { id: 'frame', name: 'Login Frame', kind: 'Frame' },
  { id: 'form', name: 'Form Group', kind: 'Auto' },
  { id: 'heading', name: 'Heading', kind: 'Text' },
  { id: 'components', name: 'Inputs & CTA', kind: 'Comp' },
];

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

function getInspectorFor(
  layer: SelectedLayerId,
  state: LoginVariation,
): InspectorState {
  switch (layer) {
    case 'frame':
      return {
        label: 'Login Frame',
        x: 0,
        y: 0,
        w: state.frameWidth,
        h: state.frameHeight,
        fontSize: '—',
        fontWeight: '—',
        radius: state.frameRadius,
        gap: state.formGap,
        fill: state.frameBg,
      };
    case 'form':
      return {
        label: 'Form Group',
        x: Math.round(state.formX),
        y: Math.round(state.formY),
        w: state.formWidth,
        h: 196,
        fontSize: '—',
        fontWeight: '—',
        radius: 0,
        gap: state.formGap,
        fill: 'Transparent',
      };
    case 'heading':
      return {
        label: 'Heading',
        x: Math.round(state.formX),
        y: 28,
        w: state.formWidth,
        h: Math.round(state.headingSize * 1.25),
        fontSize: `${state.headingSize}px`,
        fontWeight: `${state.headingWeight}`,
        radius: 0,
        gap: state.formGap,
        fill: state.headingColor,
      };
    case 'components':
      return {
        label: 'Inputs & CTA',
        x: Math.round(state.formX),
        y: 86,
        w: state.formWidth,
        h: state.inputHeight * 2 + state.buttonHeight + state.formGap * 2,
        fontSize: '13px',
        fontWeight: '500',
        radius: state.buttonRadius,
        gap: state.formGap,
        fill: state.buttonBg,
      };
    default:
      return {
        label: 'Canvas',
        x: 0,
        y: 0,
        w: state.frameWidth,
        h: state.frameHeight,
        fontSize: '—',
        fontWeight: '—',
        radius: state.frameRadius,
        gap: state.formGap,
        fill: state.frameBg,
      };
  }
}

export function DesignEditor() {
  const prefersReducedMotion = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const componentsRef = useRef<HTMLDivElement>(null);
  const splitPanelRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [variationIdx, setVariationIdx] = useState(0);
  const variationIdxRef = useRef(0);

  const [selectedLayer, setSelectedLayer] = useState<SelectedLayerId>(null);
  const [showGuides, setShowGuides] = useState(false);
  const [activeTool, setActiveTool] = useState<'move' | 'frame' | 'text'>('move');
  const [liveState, setLiveState] = useState<LoginVariation>(() =>
    prefersReducedMotion ? DESIGN_VARIATIONS[1] : INITIAL_LOGIN_STATE,
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.15 },
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isVisible) return;

    let cancelled = false;
    const timeouts: number[] = [];
    const cursorEl = cursorRef.current;
    const frameEl = frameRef.current;
    const formEl = formRef.current;
    const headingEl = headingRef.current;
    const componentsEl = componentsRef.current;
    const splitEl = splitPanelRef.current;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timeouts.push(id);
      });

    const moveCursorTo = (
      target: HTMLElement | null,
      offsetXRatio = 0.5,
      offsetYRatio = 0.5,
      duration = 0.55,
    ) => {
      const root = rootRef.current;
      if (!root || !cursorEl || !target) return;

      const rootRect = root.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const x = targetRect.left - rootRect.left + targetRect.width * offsetXRatio;
      const y = targetRect.top - rootRect.top + targetRect.height * offsetYRatio;

      gsap.to(cursorEl, {
        x,
        y,
        opacity: 1,
        duration,
        ease: 'power2.inOut',
      });
    };

    const pulseClick = () => {
      if (!cursorEl) return;
      gsap.to(cursorEl, {
        scale: 0.85,
        duration: 0.09,
        yoyo: true,
        repeat: 1,
      });
    };

    const applyVisualInstant = (state: LoginVariation) => {
      if (frameEl) {
        gsap.set(frameEl, {
          width: state.frameWidth,
          height: state.frameHeight,
          backgroundColor: state.frameBg,
          borderRadius: state.frameRadius,
        });
      }
      if (formEl) {
        gsap.set(formEl, {
          x: state.formX,
          y: state.formY,
          width: state.formWidth,
          gap: state.formGap,
        });
      }
      if (headingEl) {
        gsap.set(headingEl, {
          fontSize: state.headingSize,
          fontWeight: state.headingWeight,
          color: state.headingColor,
        });
      }
      if (splitEl) {
        gsap.set(splitEl, {
          opacity: state.hasSplitPanel ? 1 : 0,
          scaleX: state.hasSplitPanel ? 1 : 0.85,
          backgroundColor: state.splitPanelBg,
        });
      }
    };

    const runSequence = async (startIdx: number) => {
      let currentIdx = startIdx;

      while (!cancelled) {
        const target = DESIGN_VARIATIONS[currentIdx];

        // Step 1 — Initial Layout
        setSelectedLayer(null);
        setShowGuides(false);
        setActiveTool('move');
        setLiveState(INITIAL_LOGIN_STATE);
        applyVisualInstant(INITIAL_LOGIN_STATE);

        if (rootRef.current && cursorEl) {
          const rect = rootRef.current.getBoundingClientRect();
          gsap.set(cursorEl, {
            x: rect.width * 0.78,
            y: rect.height * 0.78,
            opacity: 0.95,
            scale: 1,
          });
        }

        await wait(650);
        if (cancelled) break;

        // Step 2 — Select the Main Frame
        moveCursorTo(frameEl, 0.16, 0.14, 0.55);
        await wait(600);
        if (cancelled) break;
        pulseClick();
        setSelectedLayer('frame');

        if (frameEl) {
          gsap.to(frameEl, {
            width: target.frameWidth,
            height: target.frameHeight,
            duration: 0.5,
            ease: 'power2.inOut',
          });
        }
        setLiveState((prev) => ({
          ...prev,
          frameWidth: target.frameWidth,
          frameHeight: target.frameHeight,
        }));

        await wait(750);
        if (cancelled) break;

        // Step 3 — Change Layout (Form Group + alignment guides)
        moveCursorTo(formEl, 0.5, 0.45, 0.5);
        await wait(550);
        if (cancelled) break;
        pulseClick();
        setSelectedLayer('form');
        setShowGuides(true);

        if (formEl) {
          gsap.to(formEl, {
            x: target.formX,
            y: target.formY,
            width: target.formWidth,
            gap: target.formGap,
            duration: 0.65,
            ease: 'power3.inOut',
          });
        }
        setLiveState((prev) => ({
          ...prev,
          formX: target.formX,
          formY: target.formY,
          formWidth: target.formWidth,
          formAlign: target.formAlign,
          formGap: target.formGap,
        }));

        await wait(850);
        if (cancelled) break;
        setShowGuides(false);

        // Step 4 — Typography
        setActiveTool('text');
        moveCursorTo(headingEl, 0.45, 0.5, 0.48);
        await wait(520);
        if (cancelled) break;
        pulseClick();
        setSelectedLayer('heading');

        if (headingEl) {
          gsap.to(headingEl, {
            fontSize: target.headingSize,
            fontWeight: target.headingWeight,
            color: target.headingColor,
            duration: 0.48,
            ease: 'power2.out',
          });
        }
        setLiveState((prev) => ({
          ...prev,
          headingText: target.headingText,
          headingSize: target.headingSize,
          headingWeight: target.headingWeight,
          headingColor: target.headingColor,
        }));

        await wait(780);
        if (cancelled) break;

        // Step 5 — Components (Inputs & CTA)
        setActiveTool('move');
        moveCursorTo(componentsEl, 0.5, 0.68, 0.48);
        await wait(520);
        if (cancelled) break;
        pulseClick();
        setSelectedLayer('components');

        setLiveState((prev) => ({
          ...prev,
          inputHeight: target.inputHeight,
          inputRadius: target.inputRadius,
          inputBorder: target.inputBorder,
          buttonHeight: target.buttonHeight,
          buttonRadius: target.buttonRadius,
        }));

        await wait(820);
        if (cancelled) break;

        // Step 6 — Visual Styling (Frame bg, accent color, optional split panel)
        moveCursorTo(frameEl, 0.84, 0.16, 0.48);
        await wait(520);
        if (cancelled) break;
        pulseClick();
        setSelectedLayer('frame');

        if (frameEl) {
          gsap.to(frameEl, {
            backgroundColor: target.frameBg,
            borderRadius: target.frameRadius,
            duration: 0.55,
            ease: 'power2.out',
          });
        }
        if (splitEl) {
          gsap.to(splitEl, {
            opacity: target.hasSplitPanel ? 1 : 0,
            scaleX: target.hasSplitPanel ? 1 : 0.85,
            backgroundColor: target.splitPanelBg,
            duration: 0.55,
            ease: 'power3.out',
          });
        }
        setLiveState((prev) => ({
          ...prev,
          id: target.id,
          name: target.name,
          frameBg: target.frameBg,
          frameRadius: target.frameRadius,
          hasSplitPanel: target.hasSplitPanel,
          splitPanelBg: target.splitPanelBg,
          buttonBg: target.buttonBg,
          buttonColor: target.buttonColor,
        }));

        await wait(720);
        if (cancelled) break;

        // Step 7 — Final Design (deselect all, hold cleanly)
        if (rootRef.current && cursorEl) {
          const rect = rootRef.current.getBoundingClientRect();
          gsap.to(cursorEl, {
            x: rect.width * 0.82,
            y: rect.height * 0.82,
            opacity: 0.55,
            duration: 0.55,
            ease: 'power2.out',
          });
        }
        setSelectedLayer(null);

        await wait(2250);
        if (cancelled) break;

        // Step 8 — Smooth Reset and Repeat next variation
        if (frameEl) {
          gsap.to(frameEl, {
            width: INITIAL_LOGIN_STATE.frameWidth,
            height: INITIAL_LOGIN_STATE.frameHeight,
            backgroundColor: INITIAL_LOGIN_STATE.frameBg,
            borderRadius: INITIAL_LOGIN_STATE.frameRadius,
            duration: 0.55,
            ease: 'power2.inOut',
          });
        }
        if (formEl) {
          gsap.to(formEl, {
            x: INITIAL_LOGIN_STATE.formX,
            y: INITIAL_LOGIN_STATE.formY,
            width: INITIAL_LOGIN_STATE.formWidth,
            gap: INITIAL_LOGIN_STATE.formGap,
            duration: 0.55,
            ease: 'power2.inOut',
          });
        }
        if (headingEl) {
          gsap.to(headingEl, {
            fontSize: INITIAL_LOGIN_STATE.headingSize,
            fontWeight: INITIAL_LOGIN_STATE.headingWeight,
            color: INITIAL_LOGIN_STATE.headingColor,
            duration: 0.45,
          });
        }
        if (splitEl) {
          gsap.to(splitEl, {
            opacity: 0,
            scaleX: 0.85,
            duration: 0.4,
          });
        }

        await wait(620);
        if (cancelled) break;

        currentIdx = (currentIdx + 1) % DESIGN_VARIATIONS.length;
        variationIdxRef.current = currentIdx;
        setVariationIdx(currentIdx);
      }
    };

    void runSequence(variationIdxRef.current);

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      [cursorEl, frameEl, formEl, headingEl, splitEl].forEach((el) => {
        if (el) gsap.killTweensOf(el);
      });
    };
  }, [isVisible, prefersReducedMotion]);

  const activeVariation = prefersReducedMotion
    ? DESIGN_VARIATIONS[1]
    : liveState;
  const inspector = getInspectorFor(selectedLayer, activeVariation);
  const currentVariationLabel = prefersReducedMotion
    ? DESIGN_VARIATIONS[1].name
    : DESIGN_VARIATIONS[variationIdx].name;

  return (
    <div
      ref={rootRef}
      className="design-editor"
      aria-label="Simulated design editor demonstrating login page layout and visual refinement"
    >
      {/* Top Editor Toolbar */}
      <div className="design-toolbar" aria-hidden="true">
        <div className="design-toolbar__tools">
          <span
            className={`design-tool-btn${activeTool === 'move' ? ' is-active' : ''}`}
          >
            V
          </span>
          <span
            className={`design-tool-btn${activeTool === 'frame' ? ' is-active' : ''}`}
          >
            F
          </span>
          <span
            className={`design-tool-btn${activeTool === 'text' ? ' is-active' : ''}`}
          >
            T
          </span>
        </div>

        <div className="design-toolbar__file">
          <span>login-redesign.fig</span>
          <span className="design-toolbar__variant">{currentVariationLabel}</span>
        </div>

        <div className="design-toolbar__meta">
          <span className="design-toolbar__zoom">100%</span>
        </div>
      </div>

      <div className="design-workspace">
        {/* Left Layers Sidebar */}
        <aside className="design-sidebar design-sidebar--left" aria-hidden="true">
          <div className="design-panel-title">Layers</div>
          <ul className="design-layers-list">
            {LAYERS.map((layer) => (
              <li
                key={layer.id}
                className={`design-layer-item${
                  selectedLayer === layer.id ? ' is-selected' : ''
                }`}
              >
                <span className="design-layer-item__kind">{layer.kind}</span>
                <span className="design-layer-item__name">{layer.name}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Central Canvas */}
        <div className="design-canvas">
          <div
            ref={frameRef}
            className={`design-frame${
              selectedLayer === 'frame' ? ' is-selected' : ''
            }`}
            style={
              prefersReducedMotion
                ? {
                    width: activeVariation.frameWidth,
                    height: activeVariation.frameHeight,
                    backgroundColor: activeVariation.frameBg,
                    borderRadius: activeVariation.frameRadius,
                  }
                : undefined
            }
          >
            {selectedLayer === 'frame' ? (
              <div className="design-handles" aria-hidden="true">
                <span className="design-handle design-handle--tl" />
                <span className="design-handle design-handle--tr" />
                <span className="design-handle design-handle--bl" />
                <span className="design-handle design-handle--br" />
              </div>
            ) : null}

            {showGuides ? (
              <div className="design-guides" aria-hidden="true">
                <span className="design-guide design-guide--v" />
                <span className="design-guide design-guide--h" />
              </div>
            ) : null}

            {/* Split-screen decorative visual panel (Variation B) */}
            <div
              ref={splitPanelRef}
              className="design-split-panel"
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? {
                      opacity: activeVariation.hasSplitPanel ? 1 : 0,
                      scale: activeVariation.hasSplitPanel ? 1 : 0.85,
                      backgroundColor: activeVariation.splitPanelBg,
                    }
                  : { opacity: 0 }
              }
            >
              <div className="design-split-panel__dot" />
              <div className="design-split-panel__line" />
              <div className="design-split-panel__line design-split-panel__line--short" />
            </div>

            {/* Login Form Group */}
            <div
              ref={formRef}
              className={`design-form${
                selectedLayer === 'form' ? ' is-selected' : ''
              }`}
              style={{
                textAlign: activeVariation.formAlign,
                alignItems:
                  activeVariation.formAlign === 'center' ? 'center' : 'flex-start',
                ...(prefersReducedMotion
                  ? {
                      transform: `translate(${activeVariation.formX}px, ${activeVariation.formY}px)`,
                      width: activeVariation.formWidth,
                      gap: activeVariation.formGap,
                    }
                  : {}),
              }}
            >
              {selectedLayer === 'form' ? (
                <div className="design-handles" aria-hidden="true">
                  <span className="design-handle design-handle--tl" />
                  <span className="design-handle design-handle--tr" />
                  <span className="design-handle design-handle--bl" />
                  <span className="design-handle design-handle--br" />
                </div>
              ) : null}

              <h3
                ref={headingRef}
                className={`design-login-heading${
                  selectedLayer === 'heading' ? ' is-selected' : ''
                }`}
                style={
                  prefersReducedMotion
                    ? {
                        fontSize: activeVariation.headingSize,
                        fontWeight: activeVariation.headingWeight,
                        color: activeVariation.headingColor,
                      }
                    : undefined
                }
              >
                {activeVariation.headingText}
              </h3>

              <div
                ref={componentsRef}
                className={`design-login-components${
                  selectedLayer === 'components' ? ' is-selected' : ''
                }`}
                style={{ gap: Math.max(8, activeVariation.formGap - 2) }}
              >
                <div
                  className="design-login-input"
                  style={{
                    height: activeVariation.inputHeight,
                    borderRadius: activeVariation.inputRadius,
                    borderColor: activeVariation.inputBorder,
                  }}
                >
                  <span>name@domain.com</span>
                </div>
                <div
                  className="design-login-input"
                  style={{
                    height: activeVariation.inputHeight,
                    borderRadius: activeVariation.inputRadius,
                    borderColor: activeVariation.inputBorder,
                  }}
                >
                  <span>••••••••••</span>
                </div>
                <div
                  className="design-login-button"
                  style={{
                    height: activeVariation.buttonHeight,
                    borderRadius: activeVariation.buttonRadius,
                    backgroundColor: activeVariation.buttonBg,
                    color: activeVariation.buttonColor,
                  }}
                >
                  Continue
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Properties Inspector */}
        <aside className="design-sidebar design-sidebar--right" aria-hidden="true">
          <div className="design-panel-title">{inspector.label}</div>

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
            <span className="design-prop-label">Layout</span>
            <div className="design-prop-row">
              <span>Radius</span>
              <strong>{inspector.radius}px</strong>
            </div>
            <div className="design-prop-row">
              <span>Gap</span>
              <strong>{inspector.gap}px</strong>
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
                style={{
                  backgroundColor:
                    inspector.fill === 'Transparent' ? 'transparent' : inspector.fill,
                }}
              />
              <strong>{inspector.fill}</strong>
            </div>
          </div>
        </aside>
      </div>

      {!prefersReducedMotion ? (
        <div ref={cursorRef} className="design-cursor" aria-hidden="true">
          <svg viewBox="0 0 20 24" fill="none">
            <path
              d="M2.5 2 L2.5 19 L7.2 14.8 L10.3 21.5 L12.8 20.3 L9.7 13.6 L15.8 13.6 Z"
              fill="#FFFFFF"
              stroke="#111113"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : null}
    </div>
  );
}

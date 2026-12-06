import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PARTICLE_ENGINE_CODE,
  PARTICLE_PHASE_LABELS,
  PARTICLE_PHASE_LINE_HIGHLIGHT,
  PARTICLE_SOURCE_IMAGE,
  type ParticleLogLine,
  type ParticlePhase,
} from '../../data/buildStory';
import {
  detectDeviceProfile,
  remapTargets,
  renderParticlesToBuffer,
  sampleImageToBuffers,
  scatterBuffers,
  type ParticleBuffers,
} from './particleEngine';

interface Token {
  text: string;
  kind: 'plain' | 'keyword' | 'control' | 'string' | 'number' | 'comment' | 'type' | 'fn' | 'punct';
}

const KEYWORDS = new Set(['const', 'let', 'function', 'if', 'for', 'new', 'true', 'false']);
const CONTROL_WORDS = new Set(['if', 'for', 'return']);
const TYPE_WORDS = new Set([
  'Float32Array',
  'Uint32Array',
  'window',
  'canvas',
  'ctx',
  'offscreenCtx',
  'Math',
  'frameBuf',
  'imageData',
]);

function tokenizeLine(line: string): Token[] {
  if (!line) return [{ text: ' ', kind: 'plain' }];
  if (line.trimStart().startsWith('//')) {
    return [{ text: line, kind: 'comment' }];
  }

  const tokens: Token[] = [];
  const pattern =
    /('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|[{}()[\].,:;=<>/!?+\-&|]+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), kind: 'plain' });
    }
    const value = match[0];
    const ch = value[0];
    if (ch === "'" || ch === '"') {
      tokens.push({ text: value, kind: 'string' });
    } else if (/^\d/.test(value)) {
      tokens.push({ text: value, kind: 'number' });
    } else if (/^[A-Za-z_]/.test(value)) {
      if (CONTROL_WORDS.has(value)) {
        tokens.push({ text: value, kind: 'control' });
      } else if (KEYWORDS.has(value)) {
        tokens.push({ text: value, kind: 'keyword' });
      } else if (TYPE_WORDS.has(value)) {
        tokens.push({ text: value, kind: 'type' });
      } else if (line[match.index + value.length] === '(') {
        tokens.push({ text: value, kind: 'fn' });
      } else {
        tokens.push({ text: value, kind: 'plain' });
      }
    } else {
      tokens.push({ text: value, kind: 'punct' });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), kind: 'plain' });
  }
  return tokens;
}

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

export function BuildEditor() {
  const reducedMotion = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const terminalBodyRef = useRef<HTMLDivElement>(null);

  const hasStartedRef = useRef(false);
  const phaseRef = useRef<ParticlePhase>('loading');
  const buffersRef = useRef<ParticleBuffers | null>(null);
  const imageDataRef = useRef<ImageData | null>(null);
  const frameBufRef = useRef<Uint32Array | null>(null);
  const bufSizeRef = useRef({ width: 0, height: 0, dpr: 1, particleSize: 2 });

  const pointerRef = useRef({
    x: 0,
    y: 0,
    active: false,
    userControlling: false,
  });

  const [isVisible, setIsVisible] = useState(false);
  const [phase, setPhase] = useState<ParticlePhase>(reducedMotion ? 'complete' : 'loading');
  const [particleCount, setParticleCount] = useState(0);
  const [dprValue, setDprValue] = useState(1);
  const [frameMs, setFrameMs] = useState('0.0');
  const [logs, setLogs] = useState<ParticleLogLine[]>([]);

  const codeLines = useMemo(() => PARTICLE_ENGINE_CODE.split('\n'), []);
  const activeCodeLine = PARTICLE_PHASE_LINE_HIGHLIGHT[phase];

  const appendLog = (kind: ParticleLogLine['kind'], text: string) => {
    setLogs((prev) => [
      ...prev,
      { id: `log-${prev.length + 1}-${text.slice(0, 8)}`, kind, text },
    ]);
  };

  // Trigger once when Stage 03 becomes active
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

  // Scroll terminal to latest line
  useEffect(() => {
    const el = terminalBodyRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [logs]);

  // Size canvas & reallocate pixel buffer on resize / orientation change
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const syncCanvasSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;

      const profile = detectDeviceProfile();
      const pixelW = Math.max(1, Math.round(rect.width * profile.dpr));
      const pixelH = Math.max(1, Math.round(rect.height * profile.dpr));

      if (
        bufSizeRef.current.width === pixelW &&
        bufSizeRef.current.height === pixelH
      ) {
        return;
      }

      canvas.width = pixelW;
      canvas.height = pixelH;

      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const imageData = ctx.createImageData(pixelW, pixelH);
      imageDataRef.current = imageData;
      frameBufRef.current = new Uint32Array(imageData.data.buffer);
      const particleSize = profile.isMobile
        ? profile.dpr > 1
          ? 2
          : 2
        : profile.dpr > 1
          ? 3
          : 2;

      bufSizeRef.current = {
        width: pixelW,
        height: pixelH,
        dpr: profile.dpr,
        particleSize,
      };
      setDprValue(profile.dpr);

      const buffers = buffersRef.current;
      if (buffers) {
        const snap =
          phaseRef.current === 'sampling' || phaseRef.current === 'complete';
        remapTargets(buffers, pixelW, pixelH, snap);
        if (snap && frameBufRef.current) {
          renderParticlesToBuffer(
            frameBufRef.current,
            pixelW,
            pixelH,
            buffers,
            particleSize,
          );
          ctx.putImageData(imageData, 0, 0);
        }
      }
    };

    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(wrap);
    window.addEventListener('orientationchange', syncCanvasSize);

    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', syncCanvasSize);
    };
  }, []);

  // Main deterministic finite particle reconstruction sequence
  useEffect(() => {
    if (!isVisible || hasStartedRef.current) return;
    hasStartedRef.current = true;

    let cancelled = false;
    let rafId = 0;
    let isPausedByHidden = document.hidden;
    const timers = new Set<number>();

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          resolve();
        }, ms);
        timers.add(id);
      });

    const drawStaticFrame = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { alpha: true });
      const buffers = buffersRef.current;
      const frameBuf = frameBufRef.current;
      const imageData = imageDataRef.current;
      const { width, height, particleSize } = bufSizeRef.current;
      if (!ctx || !buffers || !frameBuf || !imageData || width <= 0) return;

      renderParticlesToBuffer(frameBuf, width, height, buffers, particleSize);
      ctx.putImageData(imageData, 0, 0);
    };

    const stopRaf = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Adaptive performance tracking
    let avgFrameMs = 8;
    let slowStreak = 0;
    let metricCounter = 0;
    let lastSimTime = performance.now();

    const tick = (now: number) => {
      if (cancelled || isPausedByHidden || phaseRef.current === 'complete') {
        rafId = 0;
        return;
      }

      const workStart = performance.now();
      const dtScale = Math.min(2, Math.max(0.5, (now - lastSimTime) / 16.67));
      lastSimTime = now;

      const buffers = buffersRef.current;
      const frameBuf = frameBufRef.current;
      const imageData = imageDataRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { alpha: true });
      const { width, height, particleSize } = bufSizeRef.current;

      if (buffers && frameBuf && imageData && ctx && width > 0) {
        const count = buffers.activeCount;
        const currentPhase = phaseRef.current;
        const ptr = pointerRef.current;
        const radius = Math.min(width, height) * 0.22;
        const radiusSq = radius * radius;

        // Subtle deterministic sweep during interactive phase if user is not touching
        if (currentPhase === 'interactive' && !ptr.userControlling) {
          const t = (now * 0.0022) % (Math.PI * 2);
          ptr.x = width * (0.5 + 0.28 * Math.cos(t));
          ptr.y = height * (0.5 + 0.16 * Math.sin(t * 2));
          ptr.active = true;
        }

        const isAttracting = currentPhase === 'reconstructing';
        const isScattering = currentPhase === 'scattering' || currentPhase === 'interactive';
        const attractK = 0.085 * dtScale;
        const damping = isAttracting ? 0.82 : 0.94;

        for (let i = 0; i < count; i += 1) {
          let vx = buffers.vx[i];
          let vy = buffers.vy[i];
          let x = buffers.px[i];
          let y = buffers.py[i];

          if (ptr.active && (currentPhase === 'interactive' || currentPhase === 'reconstructing')) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < radiusSq && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const push = (1 - distSq / radiusSq) * 9.5 * dtScale;
              vx += (dx / dist) * push;
              vy += (dy / dist) * push;
            }
          }

          if (isAttracting) {
            vx = (vx + (buffers.tx[i] - x) * attractK) * damping;
            vy = (vy + (buffers.ty[i] - y) * attractK) * damping;
          } else if (isScattering) {
            vx *= damping;
            vy *= damping;
            // Bounce softly off canvas bounds while scattered
            if (x < 4 || x > width - 4) vx = -vx * 0.85;
            if (y < 4 || y > height - 4) vy = -vy * 0.85;
          }

          x += vx * dtScale;
          y += vy * dtScale;

          buffers.vx[i] = vx;
          buffers.vy[i] = vy;
          buffers.px[i] = x;
          buffers.py[i] = y;
        }

        renderParticlesToBuffer(frameBuf, width, height, buffers, particleSize);
        ctx.putImageData(imageData, 0, 0);
      }

      const workMs = performance.now() - workStart;
      avgFrameMs = avgFrameMs * 0.88 + workMs * 0.12;
      metricCounter += 1;
      if (metricCounter % 12 === 0) {
        setFrameMs(avgFrameMs.toFixed(1));
      }

      // Adaptive downscale if device struggles (> 22ms JS/Canvas frame budget)
      if (workMs > 22) {
        slowStreak += 1;
        if (slowStreak >= 10 && buffersRef.current) {
          const profile = detectDeviceProfile();
          const nextCount = Math.max(
            profile.minParticles,
            Math.floor(buffersRef.current.activeCount * 0.78),
          );
          if (nextCount < buffersRef.current.activeCount) {
            buffersRef.current.activeCount = nextCount;
            setParticleCount(nextCount);
            appendLog('metric', `[perf] Adapted active particles -> ${nextCount}`);
          }
          slowStreak = 0;
        }
      } else {
        slowStreak = 0;
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      isPausedByHidden = document.hidden;
      if (isPausedByHidden) {
        stopRaf();
      } else if (
        !cancelled &&
        phaseRef.current !== 'loading' &&
        phaseRef.current !== 'sampling' &&
        phaseRef.current !== 'complete' &&
        !rafId
      ) {
        lastSimTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    const runSequence = async () => {
      const profile = detectDeviceProfile();
      setDprValue(profile.dpr);

      if (!reducedMotion) {
        appendLog('command', 'npm run sim:reconstruct');
        appendLog('info', `[img] Loading sneaker-source.png (DPR ${profile.dpr}x)`);
      }

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Image load failed'));
        image.src = PARTICLE_SOURCE_IMAGE;
      }).catch(() => null);

      if (cancelled || !img) return;

      const { width, height } = bufSizeRef.current;
      const safeW = Math.max(300, width);
      const safeH = Math.max(200, height);
      const buffers = sampleImageToBuffers(img, safeW, safeH, profile.targetParticles);
      buffersRef.current = buffers;
      setParticleCount(buffers.activeCount);

      if (reducedMotion) {
        phaseRef.current = 'complete';
        setPhase('complete');
        remapTargets(buffers, safeW, safeH, true);
        drawStaticFrame();
        setLogs([
          { id: 'rm-1', kind: 'command', text: 'npm run sim:reconstruct' },
          {
            id: 'rm-2',
            kind: 'info',
            text: `[sample] Extracted ${buffers.activeCount} target pixels`,
          },
          {
            id: 'rm-3',
            kind: 'success',
            text: '✓ Reconstruction complete (reduced-motion static state)',
          },
        ]);
        return;
      }

      // 2. Sampled preview
      phaseRef.current = 'sampling';
      setPhase('sampling');
      drawStaticFrame();
      appendLog(
        'metric',
        `[sample] Extracted ${buffers.activeCount} particles (${profile.isMobile ? 'mobile' : 'desktop'} budget)`,
      );
      await wait(850);
      if (cancelled) return;

      // 3. Scatter particles
      phaseRef.current = 'scattering';
      setPhase('scattering');
      scatterBuffers(buffers, safeW, safeH);
      appendLog('info', `[sim] Scattered ${buffers.activeCount} typed-array particles`);
      lastSimTime = performance.now();
      if (!isPausedByHidden) {
        rafId = requestAnimationFrame(tick);
      }
      await wait(1150);
      if (cancelled) return;

      // 4. Interactive pointer force field
      phaseRef.current = 'interactive';
      setPhase('interactive');
      appendLog('info', '[input] Pointer repulsion active (mouse / touch)');
      await wait(2400);
      if (cancelled) return;

      // 5. Reconstruct image
      pointerRef.current.active = false;
      phaseRef.current = 'reconstructing';
      setPhase('reconstructing');
      appendLog('info', '[sim] Converging velocities to target positions...');
      await wait(2300);
      if (cancelled) return;

      // 6. Hold completed image indefinitely & stop rAF
      phaseRef.current = 'complete';
      setPhase('complete');
      stopRaf();
      remapTargets(buffers, bufSizeRef.current.width || safeW, bufSizeRef.current.height || safeH, true);
      drawStaticFrame();
      appendLog('success', '✓ Reconstruction complete — rAF stopped, holding frame');
    };

    void runSequence();

    return () => {
      cancelled = true;
      stopRaf();
      document.removeEventListener('visibilitychange', handleVisibility);
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, [isVisible, reducedMotion]);

  const updatePointerCoords = (clientX: number, clientY: number, isActive: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    pointerRef.current.x = (clientX - rect.left) * scaleX;
    pointerRef.current.y = (clientY - rect.top) * scaleY;
    pointerRef.current.active = isActive;
    pointerRef.current.userControlling = isActive;
  };

  return (
    <div
      ref={rootRef}
      className={`build-editor${phase === 'complete' ? ' is-complete' : ''}`}
      aria-label="Particle image reconstruction engineering workspace"
    >
      {/* Top title bar */}
      <div className="build-titlebar">
        <span className="build-titlebar__workspace">
          particle-reconstruct — Visual Studio Code
        </span>
        <span className="build-titlebar__phase">{PARTICLE_PHASE_LABELS[phase]}</span>
      </div>

      {/* Main Workbench: Left Code+Terminal, Right Particle Canvas */}
      <div className="build-workbench build-workbench--particle">
        {/* Activity Bar */}
        <aside className="build-activity-bar" aria-label="Activity bar">
          <div className="build-activity-icon is-active" title="Explorer">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className="build-activity-icon" title="Canvas 2D Profiler">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <polygon points="7 5 19 12 7 19 7 5" />
            </svg>
          </div>
        </aside>

        {/* Code + Terminal Pane */}
        <div className="build-code-pane">
          <div className="build-tabs" role="tablist" aria-label="Open files">
            <div role="tab" aria-selected="true" className="build-tab is-active">
              <span className="build-tab__name">particleEngine.ts</span>
            </div>
          </div>

          <div className="build-code-area build-code-area--compact">
            <div className="build-code-lines">
              {codeLines.map((line, idx) => {
                const lineNum = idx + 1;
                const isHighlighted = lineNum === activeCodeLine;
                const tokens = tokenizeLine(line);
                return (
                  <div
                    key={lineNum}
                    className={`build-code-row${isHighlighted ? ' is-active-line' : ''}`}
                  >
                    <span className="build-line-num" aria-hidden="true">
                      {lineNum}
                    </span>
                    <code className="build-line-text">
                      {tokens.map((token, tokenIdx) => (
                        <span key={tokenIdx} className={`tok tok--${token.kind}`}>
                          {token.text}
                        </span>
                      ))}
                    </code>
                  </div>
                );
              })}
            </div>
          </div>

          <section className="build-terminal build-terminal--compact" aria-label="Simulation output">
            <div className="build-terminal__header">
              <div className="build-terminal__tabs">
                <span className="build-terminal__tab is-active">TERMINAL</span>
              </div>
              <span className="build-terminal__shell">canvas2d — worker</span>
            </div>
            <div ref={terminalBodyRef} className="build-terminal__body">
              {logs.map((line) => (
                <div key={line.id} className={`build-term-line build-term-line--${line.kind}`}>
                  {line.kind === 'command' && (
                    <span className="build-term-prompt">~/sim $ </span>
                  )}
                  <span>{line.text}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Primary Focus: Live Particle Reconstruction Canvas */}
        <div ref={canvasWrapRef} className="build-canvas-stage">
          <div className="build-canvas-hud">
            <span className="build-canvas-pill">
              {particleCount.toLocaleString()} particles
            </span>
            <span className="build-canvas-pill">DPR {dprValue}x</span>
            <span className="build-canvas-pill">{frameMs} ms</span>
          </div>

          <canvas
            ref={canvasRef}
            className="build-particle-canvas"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              updatePointerCoords(e.clientX, e.clientY, true);
            }}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' || e.buttons > 0) {
                updatePointerCoords(e.clientX, e.clientY, true);
              }
            }}
            onPointerUp={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              pointerRef.current.userControlling = false;
              pointerRef.current.active = false;
            }}
            onPointerCancel={() => {
              pointerRef.current.userControlling = false;
              pointerRef.current.active = false;
            }}
            onPointerLeave={() => {
              pointerRef.current.userControlling = false;
              pointerRef.current.active = false;
            }}
          />

          <div className="build-canvas-hint">
            {phase === 'complete'
              ? 'Reconstruction complete · TypedArray Canvas 2D'
              : 'Touch or drag across canvas to repel particles'}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <footer className="build-statusbar">
        <div className="build-statusbar__left">
          <span className="build-status-item build-status-item--remote">main*</span>
          <span className="build-status-item">
            {particleCount.toLocaleString()} particles · DPR {dprValue}x
          </span>
        </div>
        <div className="build-statusbar__right">
          <span className="build-status-item">{PARTICLE_PHASE_LABELS[phase]}</span>
          <span className="build-status-item">Canvas 2D</span>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  FIXED_SESSION_CODE,
  INITIAL_CONSOLE_LINES,
  INITIAL_SESSION_CODE,
  VARIABLES_AFTER_STEP,
  VARIABLES_AT_BREAKPOINT,
  VARIABLES_VERIFIED,
  VERIFIED_CONSOLE_LINES,
  type DebugConsoleLine,
  type DebugVariable,
  type RefinePhaseNumber,
} from '../../data/refineStory';

interface Token {
  text: string;
  kind: 'plain' | 'keyword' | 'control' | 'string' | 'number' | 'comment' | 'type' | 'fn' | 'punct';
}

const KEYWORDS = new Set(['export', 'function', 'const', 'let', 'if', 'return', 'true', 'false']);
const CONTROL_WORDS = new Set(['export', 'if', 'return']);
const TYPE_WORDS = new Set(['Date', 'now', 'session', 'expiresAt', 'expiresAtMs', 'remainingMs']);

function tokenizeLine(line: string): Token[] {
  if (!line) return [{ text: ' ', kind: 'plain' }];

  const trimmed = line.trimStart();
  if (trimmed.startsWith('//')) {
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
    const firstChar = value[0];

    if (firstChar === "'" || firstChar === '"') {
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

type DebugToolbarAction = 'continue' | 'stepOver' | 'stepInto' | 'stop' | null;

export function RefineDebugger() {
  const reducedMotion = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const gutterLine6Ref = useRef<HTMLButtonElement>(null);
  const codeLine6Ref = useRef<HTMLDivElement>(null);
  const btnContinueRef = useRef<HTMLButtonElement>(null);
  const btnStepOverRef = useRef<HTMLButtonElement>(null);
  const btnStopRef = useRef<HTMLButtonElement>(null);
  const consoleBodyRef = useRef<HTMLDivElement>(null);

  const hasStartedRef = useRef(false);

  const [isVisible, setIsVisible] = useState(false);
  const [phase, setPhase] = useState<RefinePhaseNumber>(1);
  const [phaseLabel, setPhaseLabel] = useState('Phase 1/5: Bug Detected');
  const [code, setCode] = useState(INITIAL_SESSION_CODE);
  const [breakpointLine, setBreakpointLine] = useState<number | null>(null);
  const [executionLine, setExecutionLine] = useState<number | null>(null);
  const [isDebugging, setIsDebugging] = useState(false);
  const [activeToolbarBtn, setActiveToolbarBtn] = useState<DebugToolbarAction>(null);
  const [variables, setVariables] = useState<DebugVariable[]>([]);
  const [consoleLines, setConsoleLines] = useState<DebugConsoleLine[]>(INITIAL_CONSOLE_LINES);
  const [consoleTyping, setConsoleTyping] = useState('');
  const [isTypingCode, setIsTypingCode] = useState(false);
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
    const el = consoleBodyRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [consoleLines, consoleTyping]);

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

    const moveCursorToElement = (el: HTMLElement | null, offsetX = 0.5, offsetY = 0.5) => {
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
        duration: 0.52,
        ease: 'power2.inOut',
      });
    };

    const run = async () => {
      const root = rootRef.current;
      const cursor = cursorRef.current;
      if (root && cursor) {
        gsap.set(cursor, {
          x: root.clientWidth * 0.52,
          y: root.clientHeight * 0.68,
          opacity: 0,
        });
      }

      // Phase 1 — Bug detected (initial error already visible in debug console)
      setPhase(1);
      setPhaseLabel('Phase 1/5: Bug Detected');
      await wait(1100);
      if (cancelled) return;

      // Phase 2 — Investigation: navigate to line 6, set breakpoint, start debugger
      setPhase(2);
      setPhaseLabel('Phase 2/5: Investigation');
      moveCursorToElement(codeLine6Ref.current, 0.32, 0.5);
      await wait(650);
      if (cancelled) return;

      moveCursorToElement(gutterLine6Ref.current, 0.5, 0.5);
      await wait(560);
      if (cancelled) return;
      setBreakpointLine(6);
      await wait(420);
      if (cancelled) return;

      moveCursorToElement(btnContinueRef.current, 0.5, 0.5);
      await wait(560);
      if (cancelled) return;
      setActiveToolbarBtn('continue');
      await wait(180);
      setActiveToolbarBtn(null);
      setIsDebugging(true);
      setExecutionLine(6);
      setVariables(VARIABLES_AT_BREAKPOINT);
      await wait(700);
      if (cancelled) return;

      // Phase 3 — Trace the issue: step over to reveal negative remainingMs
      setPhase(3);
      setPhaseLabel('Phase 3/5: Trace Root Cause');
      moveCursorToElement(btnStepOverRef.current, 0.5, 0.5);
      await wait(560);
      if (cancelled) return;
      setActiveToolbarBtn('stepOver');
      await wait(180);
      setActiveToolbarBtn(null);
      setExecutionLine(7);
      setVariables(VARIABLES_AFTER_STEP);
      await wait(1450);
      if (cancelled) return;

      // Phase 4 — Fix: stop debugger, edit buggy line, remove breakpoint
      setPhase(4);
      setPhaseLabel('Phase 4/5: Apply Fix');
      moveCursorToElement(btnStopRef.current, 0.5, 0.5);
      await wait(520);
      if (cancelled) return;
      setActiveToolbarBtn('stop');
      await wait(180);
      setActiveToolbarBtn(null);
      setIsDebugging(false);
      setExecutionLine(null);

      moveCursorToElement(codeLine6Ref.current, 0.48, 0.5);
      await wait(560);
      if (cancelled) return;

      setIsTypingCode(true);
      const prefix = `export function isSessionValid(session, now = Date.now()) {\n  if (!session || !session.expiresAt) {\n    return false;\n  }\n\n`;
      const suffix = `\n  return remainingMs > 0;\n}`;
      const buggyBody = `  const remainingMs = session.expiresAt - now;`;
      const fixedBody = `  const expiresAtMs = session.expiresAt * 1000;\n  const remainingMs = expiresAtMs - now;`;

      // Erase buggy line realistically
      for (let len = buggyBody.length; len >= 0; len -= 3) {
        if (cancelled) return;
        setCode(prefix + buggyBody.slice(0, Math.max(0, len)) + suffix);
        await wait(16);
      }

      await wait(160);
      // Type fixed lines realistically
      for (let len = 0; len <= fixedBody.length; len += 2) {
        if (cancelled) return;
        setCode(prefix + fixedBody.slice(0, Math.min(fixedBody.length, len)) + suffix);
        await wait(18);
      }
      setCode(FIXED_SESSION_CODE);
      setIsTypingCode(false);
      await wait(320);
      if (cancelled) return;

      // Remove breakpoint
      moveCursorToElement(gutterLine6Ref.current, 0.5, 0.5);
      await wait(520);
      if (cancelled) return;
      setBreakpointLine(null);
      await wait(360);
      if (cancelled) return;

      // Phase 5 — Verification: clear error, rerun test, show completion state
      setPhase(5);
      setPhaseLabel('Phase 5/5: Verification');
      moveCursorToElement(consoleBodyRef.current, 0.28, 0.65);
      await wait(520);
      if (cancelled) return;

      setConsoleLines([]);
      const cmd = 'npm test -- tests/session.test.js';
      for (let i = 1; i <= cmd.length; i += 1) {
        if (cancelled) return;
        setConsoleTyping(cmd.slice(0, i));
        await wait(24);
      }
      await wait(160);
      if (cancelled) return;
      setConsoleTyping('');
      setConsoleLines([VERIFIED_CONSOLE_LINES[0]]);
      await wait(280);

      for (let i = 1; i < VERIFIED_CONSOLE_LINES.length; i += 1) {
        if (cancelled) return;
        setConsoleLines((prev) => [...prev, VERIFIED_CONSOLE_LINES[i]]);
        if (i === 2) {
          setVariables(VARIABLES_VERIFIED);
        }
        await wait(240);
      }

      if (cancelled) return;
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

  const effectivePhase = reducedMotion ? 5 : phase;
  const effectivePhaseLabel = reducedMotion
    ? 'Phase 5/5: Verification'
    : phaseLabel;
  const effectiveCode = reducedMotion ? FIXED_SESSION_CODE : code;
  const effectiveBreakpoint = reducedMotion ? null : breakpointLine;
  const effectiveExecLine = reducedMotion ? null : executionLine;
  const effectiveDebugging = reducedMotion ? false : isDebugging;
  const effectiveVariables = reducedMotion ? VARIABLES_VERIFIED : variables;
  const effectiveConsoleLines = reducedMotion
    ? VERIFIED_CONSOLE_LINES
    : consoleLines;
  const effectiveConsoleTyping = reducedMotion ? '' : consoleTyping;
  const effectiveIsComplete = reducedMotion || isComplete;

  const codeLines = useMemo(() => effectiveCode.split('\n'), [effectiveCode]);

  return (
    <div
      ref={rootRef}
      className={`refine-editor${effectiveDebugging ? ' is-debugging' : ''}${effectiveIsComplete ? ' is-complete' : ''}`}
      aria-label="Full-screen VS Code debugging and verification simulation"
    >
      {/* Top titlebar */}
      <div className="refine-titlebar">
        <span className="refine-titlebar__workspace">
          login-app — Run and Debug (session.test.js)
        </span>
        <span className="refine-titlebar__phase">{effectivePhaseLabel}</span>
      </div>

      {/* Debug Toolbar */}
      <div className="refine-debug-toolbar" role="toolbar" aria-label="Debug controls">
        <button
          ref={btnContinueRef}
          type="button"
          tabIndex={-1}
          className={`refine-dbg-btn${activeToolbarBtn === 'continue' ? ' is-pressed' : ''}`}
          title={effectiveDebugging ? 'Continue (F5)' : 'Start Debugging (F5)'}
        >
          <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor">
            <path d="M4 3l9 5-9 5V3z" />
          </svg>
          <span>{effectiveDebugging ? 'Continue' : 'Debug'}</span>
        </button>
        <button
          ref={btnStepOverRef}
          type="button"
          tabIndex={-1}
          disabled={!effectiveDebugging}
          className={`refine-dbg-btn${activeToolbarBtn === 'stepOver' ? ' is-pressed' : ''}`}
          title="Step Over (F10)"
        >
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 9a5 5 0 0 1 10 0" />
            <polyline points="10.5 6.5 13 9 10.5 11.5" />
            <circle cx="8" cy="12.5" r="1.4" fill="currentColor" stroke="none" />
          </svg>
          <span>Step Over</span>
        </button>
        <button
          type="button"
          tabIndex={-1}
          disabled={!effectiveDebugging}
          className="refine-dbg-btn"
          title="Step Into (F11)"
        >
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="8" y1="2.5" x2="8" y2="10.5" />
            <polyline points="5 7.5 8 10.5 11 7.5" />
            <circle cx="8" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
          </svg>
          <span>Step Into</span>
        </button>
        <button
          ref={btnStopRef}
          type="button"
          tabIndex={-1}
          disabled={!effectiveDebugging}
          className={`refine-dbg-btn refine-dbg-btn--stop${activeToolbarBtn === 'stop' ? ' is-pressed' : ''}`}
          title="Stop (Shift+F5)"
        >
          <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
            <rect x="3.5" y="3.5" width="9" height="9" rx="1" />
          </svg>
          <span>Stop</span>
        </button>
      </div>

      {/* Main Workbench */}
      <div className="refine-workbench">
        {/* Activity Bar */}
        <aside className="build-activity-bar" aria-label="Activity bar">
          <div className="build-activity-icon" title="Explorer">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className="build-activity-icon" title="Search">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16.5" y2="16.5" />
            </svg>
          </div>
          <div className="build-activity-icon is-active" title="Run and Debug">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <polygon points="7 5 19 12 7 19 7 5" />
            </svg>
          </div>
        </aside>

        {/* Debug & Variable Inspection Sidebar */}
        <aside className="refine-sidebar" aria-label="Debug sidebar">
          <div className="refine-sidebar__section">
            <div className="refine-sidebar__header">EXPLORER</div>
            <div className="refine-file-list">
              <div className="refine-file-item is-active">
                <span className="build-file-badge build-file-badge--js">JS</span>
                <span>server/utils/session.js</span>
              </div>
              <div className="refine-file-item">
                <span className="build-file-badge build-file-badge--js">JS</span>
                <span>tests/session.test.js</span>
              </div>
            </div>
          </div>

          <div className="refine-sidebar__section refine-sidebar__section--vars">
            <div className="refine-sidebar__header">
              <span>VARIABLES</span>
              <span className="refine-scope-tag">Local</span>
            </div>
            {effectiveVariables.length === 0 ? (
              <div className="refine-empty-vars">
                Not paused — set a breakpoint to inspect runtime values.
              </div>
            ) : (
              <div className="refine-vars-list">
                {effectiveVariables.map((variable) => (
                  <div
                    key={variable.name}
                    className={`refine-var-row refine-var-row--${variable.highlight ?? 'normal'}`}
                  >
                    <div className="refine-var-row__top">
                      <span className="refine-var-name">{variable.name}:</span>
                      <span className="refine-var-val">{variable.value}</span>
                    </div>
                    <span className="refine-var-type">{variable.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="refine-sidebar__section">
            <div className="refine-sidebar__header">BREAKPOINTS</div>
            <div className="refine-bp-list">
              {effectiveBreakpoint ? (
                <div className="refine-bp-item">
                  <span className="refine-bp-dot" aria-hidden="true" />
                  <span>session.js : line {effectiveBreakpoint}</span>
                </div>
              ) : (
                <div className="refine-empty-vars">No active breakpoints</div>
              )}
            </div>
          </div>
        </aside>

        {/* Code Editor + Debug Console */}
        <div className="build-main-col">
          <div className="build-tabs" role="tablist" aria-label="Open files">
            <div role="tab" aria-selected="true" className="build-tab is-active">
              <span className="build-tab__name">session.js</span>
              {isTypingCode ? <span className="build-tab__dot" /> : null}
            </div>
            <div role="tab" aria-selected="false" className="build-tab">
              <span className="build-tab__name">session.test.js</span>
            </div>
          </div>

          <div className="build-breadcrumbs">
            <span className="build-breadcrumb">login-app</span>
            <span className="build-breadcrumb">
              <span className="build-breadcrumb__sep" aria-hidden="true">
                ›
              </span>
              server
            </span>
            <span className="build-breadcrumb">
              <span className="build-breadcrumb__sep" aria-hidden="true">
                ›
              </span>
              utils
            </span>
            <span className="build-breadcrumb">
              <span className="build-breadcrumb__sep" aria-hidden="true">
                ›
              </span>
              session.js
            </span>
          </div>

          <div className="refine-code-area">
            <div className="build-code-lines">
              {codeLines.map((line, index) => {
                const lineNum = index + 1;
                const hasBreakpoint = effectiveBreakpoint === lineNum;
                const isExecLine = effectiveExecLine === lineNum;
                const tokens = tokenizeLine(line);

                return (
                  <div
                    key={lineNum}
                    ref={lineNum === 6 ? codeLine6Ref : undefined}
                    className={`refine-code-row${isExecLine ? ' is-exec-line' : ''}`}
                  >
                    <button
                      ref={lineNum === 6 ? gutterLine6Ref : undefined}
                      type="button"
                      tabIndex={-1}
                      aria-label={`Line ${lineNum} gutter`}
                      className="refine-gutter-btn"
                    >
                      {hasBreakpoint && (
                        <span className="refine-gutter-bp" aria-label="Breakpoint" />
                      )}
                      {isExecLine && (
                        <span className="refine-gutter-exec" aria-label="Current execution line">
                          ▶
                        </span>
                      )}
                    </button>
                    <span className="build-line-num" aria-hidden="true">
                      {lineNum}
                    </span>
                    <code className="build-line-text">
                      {tokens.map((token, tokenIdx) => (
                        <span key={tokenIdx} className={`tok tok--${token.kind}`}>
                          {token.text}
                        </span>
                      ))}
                      {isTypingCode && lineNum === 6 && (
                        <span className="build-caret" aria-hidden="true" />
                      )}
                    </code>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Debug Console / Test Terminal */}
          <section className="refine-console" aria-label="Debug console and test runner">
            <div className="build-terminal__header">
              <div className="build-terminal__tabs">
                <span className="build-terminal__tab is-active">DEBUG CONSOLE</span>
                <span className="build-terminal__tab">TERMINAL</span>
              </div>
              <span className="refine-console__status">
                {effectiveIsComplete
                  ? 'DEBUGGING COMPLETE · ALL TESTS PASSED'
                  : effectivePhase === 1
                    ? '1 failing test'
                    : effectiveDebugging
                      ? 'Paused on breakpoint'
                      : 'Running verification'}
              </span>
            </div>

            <div ref={consoleBodyRef} className="build-terminal__body">
              {effectiveConsoleLines.map((line) => (
                <div
                  key={line.id}
                  className={`refine-console-line refine-console-line--${line.kind}`}
                >
                  {line.kind === 'command' && (
                    <span className="build-term-prompt">~/login-app $ </span>
                  )}
                  <span>{line.text}</span>
                </div>
              ))}

              {!effectiveIsComplete && effectiveConsoleTyping && (
                <div className="refine-console-line refine-console-line--command">
                  <span className="build-term-prompt">~/login-app $ </span>
                  <span>{effectiveConsoleTyping}</span>
                  <span className="build-term-cursor" aria-hidden="true" />
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Status Bar */}
      <footer className="refine-statusbar">
        <div className="build-statusbar__left">
          <span className="build-status-item build-status-item--remote">main*</span>
          <span className="build-status-item">
            {effectiveIsComplete ? '0 errors · ALL TESTS PASSED' : effectivePhaseLabel}
          </span>
        </div>
        <div className="build-statusbar__right">
          <span className="build-status-item">
            {effectiveIsComplete
              ? 'DEBUGGING COMPLETE'
              : `Phase ${effectivePhase}/5`}
          </span>
          <span className="build-status-item">JavaScript</span>
          <span className="build-status-item">UTF-8</span>
        </div>
      </footer>

      {/* Simulated Cursor */}
      <div ref={cursorRef} className="build-cursor" aria-hidden="true">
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

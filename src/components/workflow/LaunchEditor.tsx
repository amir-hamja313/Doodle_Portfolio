import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ALL_LAUNCH_FILE_IDS,
  LAUNCH_FILES,
  LAUNCH_SEQUENCE,
  type LaunchFileId,
  type LaunchPhaseNumber,
} from '../../data/launchStory';

interface Token {
  text: string;
  kind: 'plain' | 'keyword' | 'control' | 'string' | 'number' | 'comment' | 'type' | 'fn' | 'punct';
}

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'const',
  'async',
  'function',
  'return',
  'if',
  'new',
  'throw',
  'await',
  'true',
  'false',
]);

const CONTROL_WORDS = new Set(['import', 'from', 'export', 'default', 'return', 'if', 'throw', 'await']);

const TYPE_WORDS = new Set([
  'defineConfig',
  'react',
  'Error',
  'Array',
  'console',
  'fetch',
  'NODE_ENV',
  'PORT',
  'CLIENT_ORIGIN',
  'API_BASE_URL',
  'MONGO_URI',
  'JWT_SECRET',
]);

function tokenizeLine(line: string): Token[] {
  if (!line) return [{ text: ' ', kind: 'plain' }];

  const trimmed = line.trimStart();
  if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
    return [{ text: line, kind: 'comment' }];
  }

  const tokens: Token[] = [];
  const pattern =
    /('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|[{}()[\].,:;=<>/!?+\-&|]+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), kind: 'plain' });
    }

    const value = match[0];
    const firstChar = value[0];

    if (firstChar === "'" || firstChar === '"' || firstChar === '`') {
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

function buildCompletedContents(): Partial<Record<LaunchFileId, string>> {
  const result: Partial<Record<LaunchFileId, string>> = {};
  for (const id of ALL_LAUNCH_FILE_IDS) {
    result[id] = LAUNCH_FILES[id].code;
  }
  return result;
}

export function LaunchEditor() {
  const reducedMotion = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const explorerRef = useRef<HTMLElement>(null);
  const codeAreaRef = useRef<HTMLDivElement>(null);
  const fileRowRefs = useRef<Partial<Record<LaunchFileId, HTMLButtonElement | null>>>({});

  const hasStartedRef = useRef(false);

  const [isVisible, setIsVisible] = useState(false);
  const [phase, setPhase] = useState<LaunchPhaseNumber>(1);
  const [phaseLabel, setPhaseLabel] = useState('Phase 1/5: Production Env');
  const [revealedFiles, setRevealedFiles] = useState<LaunchFileId[]>([]);
  const [openTabs, setOpenTabs] = useState<LaunchFileId[]>([]);
  const [activeFile, setActiveFile] = useState<LaunchFileId>('.env.production');
  const [fileContents, setFileContents] = useState<Partial<Record<LaunchFileId, string>>>({});
  const [typingFile, setTypingFile] = useState<LaunchFileId | null>(null);
  const [focusArea, setFocusArea] = useState<'explorer' | 'editor'>('editor');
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
    const el = codeAreaRef.current;
    if (!el || !typingFile) return;
    el.scrollTop = el.scrollHeight;
  }, [fileContents, typingFile]);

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

    const moveCursorTo = (target: 'explorer' | 'editor', file?: LaunchFileId) => {
      const root = rootRef.current;
      const cursor = cursorRef.current;
      if (!root || !cursor) return;

      const rootRect = root.getBoundingClientRect();
      let destX = rootRect.width * 0.52;
      let destY = rootRect.height * 0.42;

      if (target === 'explorer') {
        const row = file ? fileRowRefs.current[file] : explorerRef.current;
        if (row) {
          const r = row.getBoundingClientRect();
          destX = r.left - rootRect.left + Math.min(r.width * 0.62, 110);
          destY = r.top - rootRect.top + r.height * 0.55;
        }
      } else if (target === 'editor' && codeAreaRef.current) {
        const r = codeAreaRef.current.getBoundingClientRect();
        destX = r.left - rootRect.left + r.width * 0.44;
        destY = r.top - rootRect.top + Math.min(r.height * 0.42, 160);
      }

      gsap.to(cursor, {
        x: destX,
        y: destY,
        opacity: 1,
        duration: 0.42,
        ease: 'power2.inOut',
      });
    };

    const run = async () => {
      const cursor = cursorRef.current;
      const root = rootRef.current;
      if (cursor && root) {
        gsap.set(cursor, {
          x: root.clientWidth * 0.46,
          y: root.clientHeight * 0.48,
          opacity: 0,
        });
      }

      for (const step of LAUNCH_SEQUENCE) {
        if (cancelled) return;

        if (step.type === 'phase') {
          setPhase(step.phase);
          setPhaseLabel(step.label);
          await wait(step.pauseMs);
        } else if (step.type === 'reveal-file') {
          setRevealedFiles((prev) =>
            prev.includes(step.file) ? prev : [...prev, step.file],
          );
          await wait(step.pauseMs);
        } else if (step.type === 'focus') {
          setFocusArea(step.target);
          moveCursorTo(step.target, step.file);
          if (step.file) {
            const targetFile = step.file;
            setOpenTabs((prev) =>
              prev.includes(targetFile) ? prev : [...prev, targetFile],
            );
            setActiveFile(targetFile);
            setFileContents((prev) =>
              prev[targetFile] !== undefined ? prev : { ...prev, [targetFile]: '' },
            );
          }
          await wait(step.pauseMs);
        } else if (step.type === 'type-code') {
          const fullCode = LAUNCH_FILES[step.file].code;
          setTypingFile(step.file);
          setActiveFile(step.file);

          let index = 0;
          while (index < fullCode.length && !cancelled) {
            const chunk = fullCode[index] === '\n' ? 1 : 4;
            index = Math.min(fullCode.length, index + chunk);
            const slice = fullCode.slice(0, index);
            setFileContents((prev) => ({ ...prev, [step.file]: slice }));
            await wait(step.charIntervalMs);
          }

          setTypingFile(null);
          await wait(step.pauseMs);
        }
      }

      if (cancelled) return;

      setIsComplete(true);
      setTypingFile(null);
      setPhaseLabel('LAUNCHED · PRODUCTION LIVE');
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
  const effectivePhaseLabel = reducedMotion ? 'LAUNCHED · PRODUCTION LIVE' : phaseLabel;
  const effectiveRevealedFiles = reducedMotion ? ALL_LAUNCH_FILE_IDS : revealedFiles;
  const effectiveOpenTabs = reducedMotion ? ALL_LAUNCH_FILE_IDS : openTabs;
  const effectiveActiveFile = reducedMotion ? 'scripts/verify-launch.mjs' : activeFile;
  const effectiveFileContents = useMemo(
    () => (reducedMotion ? buildCompletedContents() : fileContents),
    [reducedMotion, fileContents],
  );
  const effectiveTypingFile = reducedMotion ? null : typingFile;
  const effectiveIsComplete = reducedMotion || isComplete;

  const activeSpec = LAUNCH_FILES[effectiveActiveFile];
  const activeCode = effectiveFileContents[effectiveActiveFile] ?? '';
  const codeLines = useMemo(() => activeCode.split('\n'), [activeCode]);

  const handleSelectFile = (fileId: LaunchFileId) => {
    if (!effectiveRevealedFiles.includes(fileId)) return;
    setOpenTabs((prev) => (prev.includes(fileId) ? prev : [...prev, fileId]));
    setActiveFile(fileId);
    if (codeAreaRef.current) {
      codeAreaRef.current.scrollTop = 0;
    }
  };

  return (
    <div
      ref={rootRef}
      className={`build-editor launch-editor${effectiveIsComplete ? ' is-complete' : ''}`}
      aria-label="Full-screen VS Code production launch configuration simulation"
    >
      {/* Top title bar */}
      <div className="build-titlebar">
        <span className="build-titlebar__workspace">cloud-sneaker — Production Release</span>
        <span className="build-titlebar__phase launch-titlebar__phase">
          {effectivePhaseLabel}
        </span>
      </div>

      {/* Main Workbench */}
      <div className="build-workbench">
        {/* Activity Bar */}
        <aside className="build-activity-bar" aria-label="Activity bar">
          <div className="build-activity-icon is-active" title="Explorer">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className="build-activity-icon" title="Source Control">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="6" cy="6" r="2.5" />
              <circle cx="18" cy="18" r="2.5" />
              <circle cx="6" cy="18" r="2.5" />
              <path d="M6 8.5v7M8.5 6H15a3 3 0 0 1 3 3v6.5" />
            </svg>
            {effectiveRevealedFiles.length > 0 && (
              <span className="build-activity-badge">{effectiveRevealedFiles.length}</span>
            )}
          </div>
          <div className="build-activity-icon" title="Deploy">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 19V5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
          </div>
        </aside>

        {/* File Explorer */}
        <aside
          ref={explorerRef}
          className={`build-explorer${focusArea === 'explorer' ? ' is-focused' : ''}`}
          aria-label="Explorer"
        >
          <div className="build-explorer__header">EXPLORER</div>
          <div className="build-explorer__root">
            <span className="build-chevron" aria-hidden="true">
              ▾
            </span>
            <span>CLOUD-SNEAKER</span>
          </div>

          <div className="build-explorer__tree">
            {ALL_LAUNCH_FILE_IDS.filter((id) => effectiveRevealedFiles.includes(id)).map(
              (id) => {
                const spec = LAUNCH_FILES[id];
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      fileRowRefs.current[id] = el;
                    }}
                    type="button"
                    onClick={() => handleSelectFile(id)}
                    className={`build-tree-file launch-tree-file${effectiveActiveFile === id ? ' is-active' : ''}`}
                  >
                    <span
                      className={`build-file-badge launch-badge--${spec.badge.toLowerCase()}`}
                    >
                      {spec.badge}
                    </span>
                    <span className="build-tree-file__name">{spec.name}</span>
                  </button>
                );
              },
            )}
          </div>
        </aside>

        {/* Code Editor Column */}
        <div className="build-main-col">
          <div className="build-tabs" role="tablist" aria-label="Open files">
            {effectiveOpenTabs.map((tabId) => {
              const spec = LAUNCH_FILES[tabId];
              const isTabActive = effectiveActiveFile === tabId;
              const isTabTyping = effectiveTypingFile === tabId;

              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={isTabActive}
                  onClick={() => handleSelectFile(tabId)}
                  className={`build-tab${isTabActive ? ' is-active' : ''}`}
                >
                  <span className="build-tab__name">{spec.name}</span>
                  {isTabTyping ? (
                    <span className="build-tab__dot" aria-label="Unsaved changes" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="build-breadcrumbs" aria-label="File path">
            {activeSpec.breadcrumb.map((part, idx) => (
              <span key={part} className="build-breadcrumb">
                {idx > 0 && (
                  <span className="build-breadcrumb__sep" aria-hidden="true">
                    ›
                  </span>
                )}
                <span>{part}</span>
              </span>
            ))}
          </div>

          <div
            ref={codeAreaRef}
            className={`build-code-area${focusArea === 'editor' ? ' is-focused' : ''}`}
          >
            <div className="build-code-lines">
              {codeLines.map((line, index) => {
                const isLastLine = index === codeLines.length - 1;
                const tokens = tokenizeLine(line);

                return (
                  <div
                    key={index}
                    className={`build-code-row${isLastLine && effectiveTypingFile === effectiveActiveFile ? ' is-active-line' : ''}`}
                  >
                    <span className="build-line-num" aria-hidden="true">
                      {index + 1}
                    </span>
                    <code className="build-line-text">
                      {tokens.map((token, tokenIdx) => (
                        <span key={tokenIdx} className={`tok tok--${token.kind}`}>
                          {token.text}
                        </span>
                      ))}
                      {isLastLine && !effectiveIsComplete && effectiveTypingFile === effectiveActiveFile && (
                        <span className="build-caret" aria-hidden="true" />
                      )}
                    </code>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <footer className="build-statusbar launch-statusbar">
        <div className="build-statusbar__left">
          <span className="build-status-item build-status-item--remote">main</span>
          <span className="build-status-item">
            {effectiveIsComplete
              ? 'https://cloud-sneaker.app · LIVE'
              : `Phase ${effectivePhase}/5`}
          </span>
        </div>
        <div className="build-statusbar__right">
          <span className="build-status-item">
            {effectiveIsComplete ? 'LAUNCH COMPLETE' : 'Preparing Release'}
          </span>
          <span className="build-status-item">UTF-8</span>
        </div>
      </footer>

      {/* Simulated Cursor (hides permanently on completion) */}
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

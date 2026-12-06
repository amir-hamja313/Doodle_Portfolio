import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ALL_BUILD_FILE_IDS,
  BUILD_FILES,
  BUILD_SEQUENCE,
  type BuildFileId,
  type BuildPhaseNumber,
} from '../../data/buildStory';

interface Token {
  text: string;
  kind: 'plain' | 'keyword' | 'control' | 'string' | 'number' | 'comment' | 'type' | 'fn' | 'punct';
}

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'const',
  'let',
  'async',
  'await',
  'function',
  'return',
  'if',
  'new',
  'try',
  'catch',
  'throw',
  'true',
  'false',
]);

const CONTROL_WORDS = new Set([
  'import',
  'from',
  'export',
  'return',
  'if',
  'await',
  'try',
  'catch',
  'throw',
]);

const TYPE_WORDS = new Set([
  'mongoose',
  'bcrypt',
  'jwt',
  'Router',
  'User',
  'Sneaker',
  'express',
  'cors',
  'Error',
  'Number',
  'String',
  'process',
  'console',
  'res',
  'req',
  'next',
]);

function tokenizeLine(line: string): Token[] {
  if (!line) return [{ text: ' ', kind: 'plain' }];

  const trimmed = line.trimStart();
  if (trimmed.startsWith('//')) {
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

function buildCompletedContents(): Partial<Record<BuildFileId, string>> {
  const result: Partial<Record<BuildFileId, string>> = {};
  for (const id of ALL_BUILD_FILE_IDS) {
    result[id] = BUILD_FILES[id].code;
  }
  return result;
}

export function BuildEditor() {
  const reducedMotion = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const explorerRef = useRef<HTMLElement>(null);
  const codeAreaRef = useRef<HTMLDivElement>(null);
  const fileRowRefs = useRef<Partial<Record<BuildFileId, HTMLButtonElement | null>>>({});

  const hasStartedRef = useRef(false);

  const [isVisible, setIsVisible] = useState(false);
  const [phase, setPhase] = useState<BuildPhaseNumber>(1);
  const [phaseLabel, setPhaseLabel] = useState('Phase 1/5: Database Models');
  const [revealedFiles, setRevealedFiles] = useState<BuildFileId[]>([]);
  const [openTabs, setOpenTabs] = useState<BuildFileId[]>([]);
  const [activeFile, setActiveFile] = useState<BuildFileId>('src/models/User.js');
  const [fileContents, setFileContents] = useState<Partial<Record<BuildFileId, string>>>({});
  const [typingFile, setTypingFile] = useState<BuildFileId | null>(null);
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

    const moveCursorTo = (target: 'explorer' | 'editor', file?: BuildFileId) => {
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

      for (const step of BUILD_SEQUENCE) {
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
          const fullCode = BUILD_FILES[step.file].code;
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
      setPhaseLabel('Build Complete · API Ready');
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
  const effectivePhaseLabel = reducedMotion ? 'Build Complete · API Ready' : phaseLabel;
  const effectiveRevealedFiles = reducedMotion ? ALL_BUILD_FILE_IDS : revealedFiles;
  const effectiveOpenTabs = reducedMotion ? ALL_BUILD_FILE_IDS : openTabs;
  const effectiveActiveFile = reducedMotion ? 'src/server.js' : activeFile;
  const effectiveFileContents = useMemo(
    () => (reducedMotion ? buildCompletedContents() : fileContents),
    [reducedMotion, fileContents],
  );
  const effectiveTypingFile = reducedMotion ? null : typingFile;
  const effectiveIsComplete = reducedMotion || isComplete;

  const activeSpec = BUILD_FILES[effectiveActiveFile];
  const activeCode = effectiveFileContents[effectiveActiveFile] ?? '';
  const codeLines = useMemo(() => activeCode.split('\n'), [activeCode]);

  const handleSelectFile = (fileId: BuildFileId) => {
    if (!effectiveRevealedFiles.includes(fileId)) return;
    setOpenTabs((prev) => (prev.includes(fileId) ? prev : [...prev, fileId]));
    setActiveFile(fileId);
    if (codeAreaRef.current) {
      codeAreaRef.current.scrollTop = 0;
    }
  };

  const explorerItems: Array<{ id: BuildFileId; label: string }> = [
    { id: 'src/models/User.js', label: 'models/User.js' },
    { id: 'src/models/Sneaker.js', label: 'models/Sneaker.js' },
    { id: 'src/middleware/auth.js', label: 'middleware/auth.js' },
    { id: 'src/routes/auth.js', label: 'routes/auth.js' },
    { id: 'src/routes/orders.js', label: 'routes/orders.js' },
    { id: 'src/server.js', label: 'server.js' },
  ];

  return (
    <div
      ref={rootRef}
      className={`build-editor${effectiveIsComplete ? ' is-complete' : ''}`}
      aria-label="Full-screen VS Code Node.js and Express build simulation"
    >
      {/* Top title bar */}
      <div className="build-titlebar">
        <span className="build-titlebar__workspace">cloud-sneaker-api — Visual Studio Code</span>
        <span className="build-titlebar__phase">{effectivePhaseLabel}</span>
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
          <div className="build-activity-icon" title="Search">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16.5" y2="16.5" />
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
        </aside>

        {/* File Explorer (sidebar on desktop, touchable horizontal strip on mobile) */}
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
            <span>CLOUD-SNEAKER-API</span>
          </div>

          <div className="build-explorer__tree">
            <div className="build-tree-folder">
              <span className="build-chevron" aria-hidden="true">
                ▾
              </span>
              <span>src</span>
            </div>
            {explorerItems
              .filter((item) => effectiveRevealedFiles.includes(item.id))
              .map((item) => (
                <button
                  key={item.id}
                  ref={(el) => {
                    fileRowRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => handleSelectFile(item.id)}
                  className={`build-tree-file${effectiveActiveFile === item.id ? ' is-active' : ''}`}
                >
                  <span className="build-file-badge build-file-badge--js">JS</span>
                  <span className="build-tree-file__name">{item.label}</span>
                </button>
              ))}
          </div>
        </aside>

        {/* Code Editor Column */}
        <div className="build-main-col">
          <div className="build-tabs" role="tablist" aria-label="Open files">
            {effectiveOpenTabs.map((tabId) => {
              const spec = BUILD_FILES[tabId];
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
      <footer className="build-statusbar">
        <div className="build-statusbar__left">
          <span className="build-status-item build-status-item--remote">main*</span>
          <span className="build-status-item">0 errors</span>
          <span className="build-status-item build-status-item--phase">
            Phase {effectivePhase}/5
          </span>
        </div>
        <div className="build-statusbar__right">
          <span className="build-status-item">JavaScript</span>
          <span className="build-status-item">UTF-8</span>
          <span className="build-status-item">LF</span>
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

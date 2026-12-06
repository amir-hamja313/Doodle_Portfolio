import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ALL_BUILD_FILE_IDS,
  BUILD_FILES,
  BUILD_SEQUENCE,
  FINAL_TERMINAL_LINES,
  type BuildFileId,
  type BuildPhaseNumber,
  type TerminalLine,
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
  'default',
  'type',
  'true',
  'false',
]);

const CONTROL_WORDS = new Set(['import', 'from', 'export', 'return', 'if', 'await', 'default']);

const TYPE_WORDS = new Set([
  'mongoose',
  'Router',
  'User',
  'express',
  'cors',
  'FormEvent',
  'LoginForm',
  'App',
  'String',
  'Promise',
  'JSON',
  'process',
  'console',
  'res',
  'req',
  'fetch',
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
  const terminalBodyRef = useRef<HTMLDivElement>(null);
  const fileRowRefs = useRef<Partial<Record<BuildFileId, HTMLButtonElement | null>>>({});

  const hasStartedRef = useRef(false);

  const [isVisible, setIsVisible] = useState(false);
  const [phase, setPhase] = useState<BuildPhaseNumber>(reducedMotion ? 5 : 1);
  const [phaseLabel, setPhaseLabel] = useState(
    reducedMotion ? 'Phase 5/5: Build Complete' : 'Phase 1/5: Project Setup',
  );
  const [revealedFiles, setRevealedFiles] = useState<BuildFileId[]>(() =>
    reducedMotion ? ALL_BUILD_FILE_IDS : [],
  );
  const [openTabs, setOpenTabs] = useState<BuildFileId[]>(() =>
    reducedMotion ? ALL_BUILD_FILE_IDS : [],
  );
  const [activeFile, setActiveFile] = useState<BuildFileId>(
    reducedMotion ? 'client/src/components/LoginForm.tsx' : 'package.json',
  );
  const [fileContents, setFileContents] = useState<Partial<Record<BuildFileId, string>>>(() =>
    reducedMotion
      ? buildCompletedContents()
      : { 'package.json': BUILD_FILES['package.json'].code },
  );
  const [typingFile, setTypingFile] = useState<BuildFileId | null>(null);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>(() =>
    reducedMotion ? FINAL_TERMINAL_LINES : [],
  );
  const [terminalTyping, setTerminalTyping] = useState('');
  const [focusArea, setFocusArea] = useState<'explorer' | 'editor' | 'terminal'>('editor');
  const [isComplete, setIsComplete] = useState(reducedMotion);

  // Observe entry into viewport once; never restart once started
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

  // Reduced motion immediately locks into the final completed state
  useEffect(() => {
    if (!reducedMotion) return;
    hasStartedRef.current = true;
    if (cursorRef.current) {
      gsap.set(cursorRef.current, { opacity: 0 });
    }
  }, [reducedMotion]);

  // Keep terminal scrolled to latest output while building
  useEffect(() => {
    const el = terminalBodyRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [terminalLines, terminalTyping]);

  // Keep code editor scrolled to active typing line while typing
  useEffect(() => {
    const el = codeAreaRef.current;
    if (!el || !typingFile) return;
    el.scrollTop = el.scrollHeight;
  }, [fileContents, typingFile]);

  // Deterministic, one-time finite development sequence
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
      target: 'explorer' | 'editor' | 'terminal',
      file?: BuildFileId,
    ) => {
      const root = rootRef.current;
      const cursor = cursorRef.current;
      if (!root || !cursor) return;

      const rootRect = root.getBoundingClientRect();
      let destX = rootRect.width * 0.55;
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
        destX = r.left - rootRect.left + r.width * 0.46;
        destY = r.top - rootRect.top + Math.min(r.height * 0.45, 160);
      } else if (target === 'terminal' && terminalBodyRef.current) {
        const r = terminalBodyRef.current.getBoundingClientRect();
        destX = r.left - rootRect.left + Math.min(r.width * 0.35, 220);
        destY = r.top - rootRect.top + Math.min(r.height * 0.65, 84);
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
          x: root.clientWidth * 0.48,
          y: root.clientHeight * 0.55,
          opacity: 0,
        });
      }

      let lineCounter = 0;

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
          if (step.file === 'package.json') {
            setOpenTabs((prev) =>
              prev.includes(step.file) ? prev : [...prev, step.file],
            );
            setActiveFile('package.json');
            setFileContents((prev) => ({
              ...prev,
              'package.json': BUILD_FILES['package.json'].code,
            }));
          }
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
            const chunk = fullCode[index] === '\n' ? 1 : 3;
            index = Math.min(fullCode.length, index + chunk);
            const slice = fullCode.slice(0, index);
            setFileContents((prev) => ({ ...prev, [step.file]: slice }));
            await wait(step.charIntervalMs);
          }

          setTypingFile(null);
          await wait(step.pauseMs);
        } else if (step.type === 'terminal-command') {
          setFocusArea('terminal');
          let index = 0;
          while (index < step.command.length && !cancelled) {
            index += 1;
            setTerminalTyping(step.command.slice(0, index));
            await wait(24);
          }
          await wait(140);
          if (cancelled) return;
          lineCounter += 1;
          setTerminalTyping('');
          setTerminalLines((prev) => [
            ...prev,
            { id: `term-${lineCounter}`, kind: 'command', text: step.command },
          ]);
          await wait(step.pauseMs);
        } else if (step.type === 'terminal-log') {
          lineCounter += 1;
          setTerminalLines((prev) => [
            ...prev,
            { id: `term-${lineCounter}`, kind: step.kind, text: step.text },
          ]);
          await wait(step.pauseMs);
        }
      }

      if (cancelled) return;

      setIsComplete(true);
      setTypingFile(null);
      setTerminalTyping('');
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
  const effectivePhaseLabel = reducedMotion ? 'Phase 5/5: Build Complete' : phaseLabel;
  const effectiveRevealedFiles = reducedMotion ? ALL_BUILD_FILE_IDS : revealedFiles;
  const effectiveOpenTabs = reducedMotion ? ALL_BUILD_FILE_IDS : openTabs;
  const effectiveActiveFile = reducedMotion
    ? 'client/src/components/LoginForm.tsx'
    : activeFile;
  const effectiveFileContents = useMemo(
    () => (reducedMotion ? buildCompletedContents() : fileContents),
    [reducedMotion, fileContents],
  );
  const effectiveTypingFile = reducedMotion ? null : typingFile;
  const effectiveTerminalLines = reducedMotion ? FINAL_TERMINAL_LINES : terminalLines;
  const effectiveTerminalTyping = reducedMotion ? '' : terminalTyping;
  const effectiveIsComplete = reducedMotion || isComplete;

  const activeSpec = BUILD_FILES[effectiveActiveFile];
  const activeCode = effectiveFileContents[effectiveActiveFile] ?? '';
  const codeLines = useMemo(() => activeCode.split('\n'), [activeCode]);

  const explorerSections = useMemo(
    () => [
      {
        folder: 'server',
        items: [
          { id: 'server/models/User.js' as BuildFileId, label: 'models/User.js', badge: 'JS' },
          { id: 'server/routes/auth.js' as BuildFileId, label: 'routes/auth.js', badge: 'JS' },
          { id: 'server/server.js' as BuildFileId, label: 'server.js', badge: 'JS' },
        ],
      },
      {
        folder: 'client',
        items: [
          {
            id: 'client/src/components/LoginForm.tsx' as BuildFileId,
            label: 'src/components/LoginForm.tsx',
            badge: 'TSX',
          },
          { id: 'client/src/App.tsx' as BuildFileId, label: 'src/App.tsx', badge: 'TSX' },
        ],
      },
    ],
    [],
  );

  const languageLabel =
    activeSpec.language === 'typescriptreact'
      ? 'TypeScript JSX'
      : activeSpec.language === 'json'
        ? 'JSON'
        : 'JavaScript';

  return (
    <div
      ref={rootRef}
      className={`build-editor${effectiveIsComplete ? ' is-complete' : ''}`}
      aria-label="Full-screen VS Code build simulation"
    >
      {/* Top title bar space aligned with fixed SiteHeader, MY WORKFLOW, and 03 / BUILD */}
      <div className="build-titlebar">
        <span className="build-titlebar__workspace">login-app — Visual Studio Code</span>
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
          <div className="build-activity-icon" title="Run and Debug">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <polygon points="7 5 19 12 7 19 7 5" />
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
            <span>LOGIN-APP</span>
          </div>

          <div className="build-explorer__tree">
            {explorerSections.map((group) => {
              const visibleItems = group.items.filter((item) =>
                effectiveRevealedFiles.includes(item.id),
              );
              if (visibleItems.length === 0) return null;

              return (
                <div key={group.folder} className="build-tree-group">
                  <div className="build-tree-folder">
                    <span className="build-chevron" aria-hidden="true">
                      ▾
                    </span>
                    <span>{group.folder}</span>
                  </div>
                  {visibleItems.map((item) => (
                    <button
                      key={item.id}
                      ref={(el) => {
                        fileRowRefs.current[item.id] = el;
                      }}
                      type="button"
                      tabIndex={-1}
                      className={`build-tree-file${effectiveActiveFile === item.id ? ' is-active' : ''}`}
                    >
                      <span
                        className={`build-file-badge build-file-badge--${item.badge.toLowerCase()}`}
                      >
                        {item.badge}
                      </span>
                      <span className="build-tree-file__name">{item.label}</span>
                    </button>
                  ))}
                </div>
              );
            })}

            {effectiveRevealedFiles.includes('package.json') && (
              <button
                ref={(el) => {
                  fileRowRefs.current['package.json'] = el;
                }}
                type="button"
                tabIndex={-1}
                className={`build-tree-file build-tree-file--root${effectiveActiveFile === 'package.json' ? ' is-active' : ''}`}
              >
                <span className="build-file-badge build-file-badge--json">{'{}'}</span>
                <span className="build-tree-file__name">package.json</span>
              </button>
            )}
          </div>
        </aside>

        {/* Editor + Integrated Terminal Column */}
        <div className="build-main-col">
          {/* Open Tabs */}
          <div className="build-tabs" role="tablist" aria-label="Open files">
            {effectiveOpenTabs.map((tabId) => {
              const spec = BUILD_FILES[tabId];
              const isTabActive = effectiveActiveFile === tabId;
              const isTabTyping = effectiveTypingFile === tabId;

              return (
                <div
                  key={tabId}
                  role="tab"
                  aria-selected={isTabActive}
                  className={`build-tab${isTabActive ? ' is-active' : ''}`}
                >
                  <span className="build-tab__name">{spec.name}</span>
                  {isTabTyping ? (
                    <span className="build-tab__dot" aria-label="Unsaved changes" />
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Breadcrumbs */}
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

          {/* Code Editor */}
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
                        <span
                          key={tokenIdx}
                          className={`tok tok--${token.kind}`}
                        >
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

          {/* Integrated Terminal */}
          <section
            className={`build-terminal${focusArea === 'terminal' ? ' is-focused' : ''}`}
            aria-label="Integrated terminal"
          >
            <div className="build-terminal__header">
              <div className="build-terminal__tabs">
                <span className="build-terminal__tab is-active">TERMINAL</span>
                <span className="build-terminal__tab">OUTPUT</span>
              </div>
              <span className="build-terminal__shell">bash — login-app</span>
            </div>

            <div ref={terminalBodyRef} className="build-terminal__body">
              {effectiveTerminalLines.map((line) => (
                <div
                  key={line.id}
                  className={`build-term-line build-term-line--${line.kind}`}
                >
                  {line.kind === 'command' && (
                    <span className="build-term-prompt">~/login-app $ </span>
                  )}
                  <span>{line.text}</span>
                </div>
              ))}

              {!effectiveIsComplete && (
                <div className="build-term-line build-term-line--command">
                  <span className="build-term-prompt">~/login-app $ </span>
                  <span>{effectiveTerminalTyping}</span>
                  {focusArea === 'terminal' && (
                    <span className="build-term-cursor" aria-hidden="true" />
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* VS Code Status Bar */}
      <footer className="build-statusbar">
        <div className="build-statusbar__left">
          <span className="build-status-item build-status-item--remote">main*</span>
          <span className="build-status-item">0 errors</span>
          <span className="build-status-item build-status-item--phase">
            Phase {effectivePhase}/5
          </span>
        </div>
        <div className="build-statusbar__right">
          <span className="build-status-item">{languageLabel}</span>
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

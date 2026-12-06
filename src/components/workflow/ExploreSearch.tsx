import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EXPLORE_QUERIES } from '../../data/exploreQueries';

type SearchPhase = 'home' | 'results';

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

export function ExploreSearch() {
  const prefersReducedMotion = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const inputBoxRef = useRef<HTMLDivElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const resultsListRef = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [queryIndex, setQueryIndex] = useState(0);
  const queryIndexRef = useRef(0);
  const [typedText, setTypedText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [phase, setPhase] = useState<SearchPhase>('home');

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
    const resultsEl = resultsListRef.current;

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
      const cursor = cursorRef.current;
      if (!root || !cursor || !target) return;

      const rootRect = root.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const x = targetRect.left - rootRect.left + targetRect.width * offsetXRatio;
      const y = targetRect.top - rootRect.top + targetRect.height * offsetYRatio;

      gsap.to(cursor, {
        x,
        y,
        opacity: 1,
        duration,
        ease: 'power2.inOut',
      });
    };

    const runCycle = async (startIdx: number) => {
      let currentIdx = startIdx;

      while (!cancelled) {
        const entry = EXPLORE_QUERIES[currentIdx];
        const query = entry.query;

        // 1. Reset to search homepage cleanly
        setPhase('home');
        setTypedText('');
        setShowSuggestions(false);
        setActiveSuggestion(-1);
        setInputFocused(false);

        const root = rootRef.current;
        const cursor = cursorRef.current;
        if (root && cursor) {
          const rect = root.getBoundingClientRect();
          gsap.set(cursor, {
            x: rect.width * 0.78,
            y: rect.height * 0.78,
            opacity: 0.9,
            scale: 1,
          });
        }

        await wait(380);
        if (cancelled) break;

        // 2. Cursor glides into the search bar and focuses it
        moveCursorTo(inputBoxRef.current, 0.28, 0.52, 0.55);
        await wait(580);
        if (cancelled) break;

        setInputFocused(true);
        await wait(240);
        if (cancelled) break;

        // Move cursor slightly aside while typing
        moveCursorTo(inputBoxRef.current, 0.84, 0.68, 0.45);

        // 3. Natural typing with subtle deterministic variation + autocomplete reveal
        const suggestAt = Math.max(4, Math.floor(query.length * 0.45));

        for (let i = 1; i <= query.length; i += 1) {
          if (cancelled) break;
          setTypedText(query.slice(0, i));

          if (i === suggestAt) {
            setShowSuggestions(true);
            setActiveSuggestion(0);
          }

          const char = query[i - 1];
          const variance = ((i * 19 + currentIdx * 7) % 34) + 40;
          const delay = char === ' ' ? variance + 38 : variance;
          await wait(delay);
        }

        if (cancelled) break;
        await wait(460);
        if (cancelled) break;

        // 4. Cursor moves to submit button and clicks
        moveCursorTo(searchBtnRef.current, 0.52, 0.54, 0.48);
        await wait(500);
        if (cancelled) break;

        if (cursorRef.current) {
          gsap.to(cursorRef.current, {
            scale: 0.86,
            duration: 0.09,
            yoyo: true,
            repeat: 1,
          });
        }

        await wait(190);
        if (cancelled) break;

        // 5. Transition to realistic search results page
        setShowSuggestions(false);
        setInputFocused(false);
        setPhase('results');

        if (cursorRef.current && rootRef.current) {
          const rect = rootRef.current.getBoundingClientRect();
          gsap.to(cursorRef.current, {
            x: rect.width * 0.84,
            y: rect.height * 0.42,
            opacity: 0.72,
            duration: 0.7,
            ease: 'power2.out',
          });
        }

        await wait(60);
        if (resultsListRef.current) {
          gsap.fromTo(
            resultsListRef.current.children,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              stagger: 0.09,
              ease: 'power3.out',
            },
          );
        }

        // 6. Hold results comfortably so viewer can read
        await wait(2450);
        if (cancelled) break;

        // 7. Advance deterministically to next query
        currentIdx = (currentIdx + 1) % EXPLORE_QUERIES.length;
        queryIndexRef.current = currentIdx;
        setQueryIndex(currentIdx);
      }
    };

    void runCycle(queryIndexRef.current);

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      if (cursorEl) gsap.killTweensOf(cursorEl);
      if (resultsEl) gsap.killTweensOf(resultsEl.children);
    };
  }, [isVisible, prefersReducedMotion]);

  const activeIndex = prefersReducedMotion ? 0 : queryIndex;
  const currentEntry = EXPLORE_QUERIES[activeIndex];
  const displayPhase: SearchPhase = prefersReducedMotion ? 'results' : phase;
  const displayTypedText = prefersReducedMotion ? currentEntry.query : typedText;
  const displayFocused = !prefersReducedMotion && inputFocused;
  const displaySuggestions = !prefersReducedMotion && showSuggestions;

  return (
    <div
      ref={rootRef}
      className="explore-browser"
      aria-label="Simulated search exploration demonstrating curiosity-driven research"
    >
      <div className="explore-browser__chrome" aria-hidden="true">
        <div className="explore-browser__tab">
          <span className="explore-browser__tab-dot" />
          <span>Curio Search</span>
        </div>
        <div className="explore-browser__url">
          <span>curio.search</span>
          {displayPhase === 'results' ? (
            <span className="explore-browser__url-query">
              /search?q={encodeURIComponent(currentEntry.query)}
            </span>
          ) : null}
        </div>
      </div>

      {displayPhase === 'home' ? (
        <div className="explore-home">
          <div className="explore-wordmark" aria-hidden="true">
            <span className="explore-wordmark__c">C</span>
            <span>u</span>
            <span className="explore-wordmark__r">r</span>
            <span>i</span>
            <span className="explore-wordmark__o">o</span>
          </div>

          <div className="explore-search-wrap">
            <div
              ref={inputBoxRef}
              className={`explore-input-box${displayFocused ? ' is-focused' : ''}${
                displaySuggestions ? ' has-suggestions' : ''
              }`}
            >
              <svg
                className="explore-input-box__icon"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="9"
                  cy="9"
                  r="5.75"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M13.5 13.5 L17 17"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>

              <span className="explore-input-box__text">
                {displayTypedText}
                {displayFocused ? (
                  <span className="explore-caret" aria-hidden="true" />
                ) : null}
                {!displayTypedText && !displayFocused ? (
                  <span className="explore-input-box__placeholder">
                    Ask how something works...
                  </span>
                ) : null}
              </span>
            </div>

            {displaySuggestions ? (
              <ul className="explore-suggestions" aria-hidden="true">
                {currentEntry.suggestions.map((suggestion, idx) => (
                  <li
                    key={suggestion}
                    className={`explore-suggestion${
                      idx === activeSuggestion ? ' is-active' : ''
                    }`}
                  >
                    <svg
                      className="explore-suggestion__icon"
                      viewBox="0 0 20 20"
                      fill="none"
                    >
                      <circle
                        cx="9"
                        cy="9"
                        r="5.5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M13.2 13.2 L16.5 16.5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="explore-actions">
            <button
              ref={searchBtnRef}
              type="button"
              tabIndex={-1}
              className="explore-btn"
              aria-hidden="true"
            >
              Curio Search
            </button>
            <button
              type="button"
              tabIndex={-1}
              className="explore-btn"
              aria-hidden="true"
            >
              I&apos;m Curious
            </button>
          </div>
        </div>
      ) : (
        <div className="explore-results-page">
          <div className="explore-results-header">
            <div className="explore-results-header__row">
              <div className="explore-wordmark explore-wordmark--sm" aria-hidden="true">
                <span className="explore-wordmark__c">C</span>
                <span>u</span>
                <span className="explore-wordmark__r">r</span>
                <span>i</span>
                <span className="explore-wordmark__o">o</span>
              </div>

              <div className="explore-input-box explore-input-box--compact">
                <span className="explore-input-box__text">
                  {currentEntry.query}
                </span>
                <svg
                  className="explore-input-box__icon explore-input-box__icon--accent"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="9"
                    cy="9"
                    r="5.75"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M13.5 13.5 L17 17"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="explore-tabs" aria-hidden="true">
              <span className="explore-tab is-active">All</span>
              <span className="explore-tab">Articles</span>
              <span className="explore-tab">Docs</span>
              <span className="explore-tab">Code</span>
            </div>
          </div>

          <div className="explore-results-body">
            <p className="explore-results-stats">{currentEntry.stats}</p>

            <div ref={resultsListRef} className="explore-results-list">
              {currentEntry.results.map((result) => (
                <article key={result.title} className="explore-result-item">
                  <div className="explore-result-item__meta">
                    <span className="explore-result-item__favicon" aria-hidden="true">
                      {result.domain[0].toUpperCase()}
                    </span>
                    <div className="explore-result-item__cite">
                      <span className="explore-result-item__domain">
                        {result.domain}
                      </span>
                      <span className="explore-result-item__crumb">
                        {result.breadcrumb}
                      </span>
                    </div>
                  </div>
                  <h4 className="explore-result-item__title">{result.title}</h4>
                  <p className="explore-result-item__snippet">{result.snippet}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {!prefersReducedMotion ? (
        <div ref={cursorRef} className="explore-cursor" aria-hidden="true">
          <svg viewBox="0 0 20 24" fill="none">
            <path
              d="M2.5 2 L2.5 19 L7.2 14.8 L10.3 21.5 L12.8 20.3 L9.7 13.6 L15.8 13.6 Z"
              fill="#111113"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : null}
    </div>
  );
}

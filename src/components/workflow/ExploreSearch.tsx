import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EXPLORE_QUERIES } from '../../data/exploreQueries';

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
  const cursorRef = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [queryIndex, setQueryIndex] = useState(0);
  const queryIndexRef = useRef(0);
  const [typedText, setTypedText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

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

    const runCycle = async (startIdx: number) => {
      let currentIdx = startIdx;

      while (!cancelled) {
        const entry = EXPLORE_QUERIES[currentIdx];
        const query = entry.query;

        // 1. Ensure clean initial input state
        setTypedText('');
        setShowSuggestions(false);
        setInputFocused(false);

        if (rootRef.current && cursorEl) {
          const rect = rootRef.current.getBoundingClientRect();
          gsap.set(cursorEl, {
            x: rect.width * 0.72,
            y: rect.height * 0.72,
            opacity: 0.9,
            scale: 1,
          });
        }

        await wait(320);
        if (cancelled) break;

        // 2. Cursor glides into the search bar and focuses it
        moveCursorTo(inputBoxRef.current, 0.25, 0.52, 0.55);
        await wait(580);
        if (cancelled) break;

        setInputFocused(true);
        await wait(240);
        if (cancelled) break;

        // Move cursor slightly aside while typing
        moveCursorTo(inputBoxRef.current, 0.88, 0.65, 0.45);

        // 3. Natural typing with subtle deterministic variation + autocomplete reveal
        const suggestAt = Math.max(4, Math.floor(query.length * 0.45));

        for (let i = 1; i <= query.length; i += 1) {
          if (cancelled) break;
          setTypedText(query.slice(0, i));

          if (i === suggestAt) {
            setShowSuggestions(true);
          }

          const char = query[i - 1];
          const variance = ((i * 19 + currentIdx * 7) % 32) + 42;
          const delay = char === ' ' ? variance + 36 : variance;
          await wait(delay);
        }

        if (cancelled) break;

        // 4. Hold completed query + suggestions briefly so it is comfortable to read
        await wait(1450);
        if (cancelled) break;

        // 5. Smoothly remove the query (natural backspace) before next query
        for (let i = query.length - 1; i >= 0; i -= 1) {
          if (cancelled) break;
          setTypedText(query.slice(0, i));

          if (i <= 2) {
            setShowSuggestions(false);
          }

          await wait(20);
        }

        if (cancelled) break;
        setShowSuggestions(false);
        await wait(260);
        if (cancelled) break;

        // 6. Advance deterministically to next query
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
    };
  }, [isVisible, prefersReducedMotion]);

  const activeIndex = prefersReducedMotion ? 0 : queryIndex;
  const currentEntry = EXPLORE_QUERIES[activeIndex];
  const displayTypedText = prefersReducedMotion ? currentEntry.query : typedText;
  const displayFocused = !prefersReducedMotion && inputFocused;
  const displaySuggestions = !prefersReducedMotion && showSuggestions;

  return (
    <div
      ref={rootRef}
      className="explore-stage"
      aria-label="Simulated search exploration demonstrating curiosity-driven research"
    >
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
                  className={`explore-suggestion${idx === 0 ? ' is-active' : ''}`}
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

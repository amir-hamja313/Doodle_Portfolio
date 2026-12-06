export type RefinePhaseNumber = 1 | 2 | 3 | 4 | 5;

export interface DebugVariable {
  name: string;
  value: string;
  type: string;
  highlight?: 'normal' | 'warning' | 'ok';
}

export interface DebugConsoleLine {
  id: string;
  kind: 'command' | 'error' | 'fail' | 'info' | 'pass' | 'complete';
  text: string;
}

export const INITIAL_SESSION_CODE = `export function isSessionValid(session, now = Date.now()) {
  if (!session || !session.expiresAt) {
    return false;
  }

  const remainingMs = session.expiresAt - now;
  return remainingMs > 0;
}`;

export const FIXED_SESSION_CODE = `export function isSessionValid(session, now = Date.now()) {
  if (!session || !session.expiresAt) {
    return false;
  }

  const expiresAtMs = session.expiresAt * 1000;
  const remainingMs = expiresAtMs - now;
  return remainingMs > 0;
}`;

export const INITIAL_CONSOLE_LINES: DebugConsoleLine[] = [
  { id: 'dbg-1', kind: 'command', text: 'npm test -- tests/session.test.js' },
  { id: 'dbg-2', kind: 'fail', text: 'FAIL tests/session.test.js' },
  { id: 'dbg-3', kind: 'error', text: '✕ accepts active session before expiry (6ms)' },
  {
    id: 'dbg-4',
    kind: 'error',
    text: '  AssertionError: expected false to be true (server/utils/session.js:6)',
  },
];

export const VERIFIED_CONSOLE_LINES: DebugConsoleLine[] = [
  { id: 'ver-1', kind: 'command', text: 'npm test -- tests/session.test.js' },
  { id: 'ver-2', kind: 'pass', text: 'PASS tests/session.test.js' },
  { id: 'ver-3', kind: 'pass', text: '✓ accepts active session before expiry (3ms)' },
  { id: 'ver-4', kind: 'pass', text: '✓ rejects expired session (2ms)' },
  { id: 'ver-5', kind: 'info', text: 'Test Suites: 1 passed, 1 total · Tests: 2 passed' },
  { id: 'ver-6', kind: 'complete', text: 'ALL TESTS PASSED — DEBUGGING COMPLETE' },
];

export const VARIABLES_AT_BREAKPOINT: DebugVariable[] = [
  { name: 'session.expiresAt', value: '1733504400', type: 'number (sec)', highlight: 'normal' },
  { name: 'now', value: '1733504340000', type: 'number (ms)', highlight: 'normal' },
  { name: 'remainingMs', value: '<not evaluated>', type: 'undefined', highlight: 'normal' },
];

export const VARIABLES_AFTER_STEP: DebugVariable[] = [
  { name: 'session.expiresAt', value: '1733504400', type: 'number (sec)', highlight: 'warning' },
  { name: 'now', value: '1733504340000', type: 'number (ms)', highlight: 'warning' },
  { name: 'remainingMs', value: '-1731770836000', type: 'number (negative)', highlight: 'warning' },
  { name: 'returnValue', value: 'false', type: 'boolean', highlight: 'warning' },
];

export const VARIABLES_VERIFIED: DebugVariable[] = [
  { name: 'expiresAtMs', value: '1733504400000', type: 'number (ms)', highlight: 'ok' },
  { name: 'now', value: '1733504340000', type: 'number (ms)', highlight: 'ok' },
  { name: 'remainingMs', value: '60000', type: 'number (ms)', highlight: 'ok' },
  { name: 'returnValue', value: 'true', type: 'boolean', highlight: 'ok' },
];

export type BuildFileId =
  | 'package.json'
  | 'server/models/User.js'
  | 'server/routes/auth.js'
  | 'server/server.js'
  | 'client/src/components/LoginForm.tsx'
  | 'client/src/App.tsx';

export interface BuildFileSpec {
  id: BuildFileId;
  name: string;
  folder: string;
  language: 'json' | 'javascript' | 'typescriptreact';
  breadcrumb: string[];
  code: string;
}

export const BUILD_FILES: Record<BuildFileId, BuildFileSpec> = {
  'package.json': {
    id: 'package.json',
    name: 'package.json',
    folder: '',
    language: 'json',
    breadcrumb: ['login-app', 'package.json'],
    code: `{
  "name": "login-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev:server": "node server/server.js",
    "dev:client": "vite --root client"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "mongoose": "^8.9.5"
  }
}`,
  },
  'server/models/User.js': {
    id: 'server/models/User.js',
    name: 'User.js',
    folder: 'server/models',
    language: 'javascript',
    breadcrumb: ['login-app', 'server', 'models', 'User.js'],
    code: `import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);`,
  },
  'server/routes/auth.js': {
    id: 'server/routes/auth.js',
    name: 'auth.js',
    folder: 'server/routes',
    language: 'javascript',
    breadcrumb: ['login-app', 'server', 'routes', 'auth.js'],
    code: `import { Router } from 'express';
import { User } from '../models/User.js';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || user.passwordHash !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  return res.json({
    ok: true,
    user: { id: user._id, email: user.email },
  });
});`,
  },
  'server/server.js': {
    id: 'server/server.js',
    name: 'server.js',
    folder: 'server',
    language: 'javascript',
    breadcrumb: ['login-app', 'server', 'server.js'],
    code: `import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { authRouter } from './routes/auth.js';

const app = express();
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/login-app';

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/auth', authRouter);

mongoose.connect(MONGO_URI).then(() => {
  console.log('[db] MongoDB connected:', MONGO_URI);
  app.listen(PORT, () => {
    console.log(\`[api] Express server listening on http://localhost:\${PORT}\`);
  });
});`,
  },
  'client/src/components/LoginForm.tsx': {
    id: 'client/src/components/LoginForm.tsx',
    name: 'LoginForm.tsx',
    folder: 'client/src/components',
    language: 'typescriptreact',
    breadcrumb: ['login-app', 'client', 'src', 'components', 'LoginForm.tsx'],
    code: `import { useState, type FormEvent } from 'react';

export function LoginForm() {
  const [email, setEmail] = useState('dev@loginapp.io');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus('loading');

    const res = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    setStatus(res.ok ? 'ok' : 'error');
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <h1>Sign in</h1>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Signing in...' : 'Continue'}
      </button>
      {status === 'ok' && <p>Authenticated</p>}
    </form>
  );
}`,
  },
  'client/src/App.tsx': {
    id: 'client/src/App.tsx',
    name: 'App.tsx',
    folder: 'client/src',
    language: 'typescriptreact',
    breadcrumb: ['login-app', 'client', 'src', 'App.tsx'],
    code: `import { LoginForm } from './components/LoginForm';

export function App() {
  return (
    <main className="auth-shell">
      <LoginForm />
    </main>
  );
}

export default App;`,
  },
};

export interface TerminalLine {
  id: string;
  kind: 'command' | 'info' | 'success' | 'http';
  text: string;
}

export type BuildPhaseNumber = 1 | 2 | 3 | 4 | 5;

export type BuildStep =
  | {
      type: 'phase';
      phase: BuildPhaseNumber;
      label: string;
      pauseMs: number;
    }
  | {
      type: 'reveal-file';
      file: BuildFileId;
      pauseMs: number;
    }
  | {
      type: 'focus';
      target: 'explorer' | 'editor' | 'terminal';
      file?: BuildFileId;
      pauseMs: number;
    }
  | {
      type: 'type-code';
      file: BuildFileId;
      charIntervalMs: number;
      pauseMs: number;
    }
  | {
      type: 'terminal-command';
      command: string;
      pauseMs: number;
    }
  | {
      type: 'terminal-log';
      kind: TerminalLine['kind'];
      text: string;
      pauseMs: number;
    };

export const BUILD_SEQUENCE: BuildStep[] = [
  // Phase 1 — Project Setup
  { type: 'phase', phase: 1, label: 'Phase 1/5: Project Setup', pauseMs: 320 },
  { type: 'focus', target: 'terminal', pauseMs: 280 },
  { type: 'terminal-command', command: 'mkdir login-app && cd login-app', pauseMs: 260 },
  { type: 'terminal-command', command: 'npm init -y', pauseMs: 240 },
  { type: 'terminal-log', kind: 'info', text: 'Wrote to login-app/package.json', pauseMs: 220 },
  { type: 'reveal-file', file: 'package.json', pauseMs: 240 },
  { type: 'terminal-command', command: 'npm install express mongoose cors dotenv', pauseMs: 380 },
  { type: 'terminal-log', kind: 'success', text: '+ added 68 packages in 1.8s', pauseMs: 420 },

  // Phase 2 — Backend Development
  { type: 'phase', phase: 2, label: 'Phase 2/5: Backend & MongoDB', pauseMs: 320 },
  { type: 'reveal-file', file: 'server/models/User.js', pauseMs: 200 },
  { type: 'focus', target: 'explorer', file: 'server/models/User.js', pauseMs: 280 },
  { type: 'focus', target: 'editor', file: 'server/models/User.js', pauseMs: 220 },
  { type: 'type-code', file: 'server/models/User.js', charIntervalMs: 11, pauseMs: 360 },

  { type: 'reveal-file', file: 'server/routes/auth.js', pauseMs: 200 },
  { type: 'focus', target: 'explorer', file: 'server/routes/auth.js', pauseMs: 260 },
  { type: 'focus', target: 'editor', file: 'server/routes/auth.js', pauseMs: 220 },
  { type: 'type-code', file: 'server/routes/auth.js', charIntervalMs: 10, pauseMs: 360 },

  { type: 'reveal-file', file: 'server/server.js', pauseMs: 200 },
  { type: 'focus', target: 'explorer', file: 'server/server.js', pauseMs: 260 },
  { type: 'focus', target: 'editor', file: 'server/server.js', pauseMs: 220 },
  { type: 'type-code', file: 'server/server.js', charIntervalMs: 10, pauseMs: 340 },

  { type: 'focus', target: 'terminal', pauseMs: 260 },
  { type: 'terminal-command', command: 'npm run dev:server', pauseMs: 300 },
  {
    type: 'terminal-log',
    kind: 'success',
    text: '[db] MongoDB connected: mongodb://127.0.0.1:27017/login-app',
    pauseMs: 280,
  },
  {
    type: 'terminal-log',
    kind: 'info',
    text: '[api] Express server listening on http://localhost:4000',
    pauseMs: 460,
  },

  // Phase 3 — Frontend Development
  { type: 'phase', phase: 3, label: 'Phase 3/5: React Frontend', pauseMs: 320 },
  { type: 'reveal-file', file: 'client/src/components/LoginForm.tsx', pauseMs: 200 },
  { type: 'focus', target: 'explorer', file: 'client/src/components/LoginForm.tsx', pauseMs: 280 },
  { type: 'focus', target: 'editor', file: 'client/src/components/LoginForm.tsx', pauseMs: 220 },
  { type: 'type-code', file: 'client/src/components/LoginForm.tsx', charIntervalMs: 9, pauseMs: 360 },

  { type: 'reveal-file', file: 'client/src/App.tsx', pauseMs: 200 },
  { type: 'focus', target: 'explorer', file: 'client/src/App.tsx', pauseMs: 260 },
  { type: 'focus', target: 'editor', file: 'client/src/App.tsx', pauseMs: 220 },
  { type: 'type-code', file: 'client/src/App.tsx', charIntervalMs: 12, pauseMs: 380 },

  // Phase 4 — Integration
  { type: 'phase', phase: 4, label: 'Phase 4/5: API Integration', pauseMs: 300 },
  { type: 'focus', target: 'terminal', pauseMs: 260 },
  { type: 'terminal-command', command: 'npm run dev:client', pauseMs: 320 },
  {
    type: 'terminal-log',
    kind: 'info',
    text: 'VITE v6.1.0  ready in 214 ms  ->  http://localhost:5173/',
    pauseMs: 340,
  },
  {
    type: 'terminal-log',
    kind: 'http',
    text: '[api] POST /api/auth/login 200 OK (18ms) — dev@loginapp.io',
    pauseMs: 280,
  },
  {
    type: 'terminal-log',
    kind: 'success',
    text: '[auth] Session verified -> { ok: true, user: { email: "dev@loginapp.io" } }',
    pauseMs: 420,
  },

  // Phase 5 — Completion
  { type: 'phase', phase: 5, label: 'Phase 5/5: Build Complete', pauseMs: 280 },
  { type: 'focus', target: 'editor', file: 'client/src/components/LoginForm.tsx', pauseMs: 240 },
  {
    type: 'terminal-log',
    kind: 'success',
    text: '✓ Full-stack login-app running (Express + MongoDB + React)',
    pauseMs: 0,
  },
];

export const ALL_BUILD_FILE_IDS: BuildFileId[] = [
  'server/models/User.js',
  'server/routes/auth.js',
  'server/server.js',
  'client/src/components/LoginForm.tsx',
  'client/src/App.tsx',
  'package.json',
];

export const FINAL_TERMINAL_LINES: TerminalLine[] = [
  { id: 't-1', kind: 'command', text: 'mkdir login-app && cd login-app' },
  { id: 't-2', kind: 'command', text: 'npm init -y' },
  { id: 't-3', kind: 'info', text: 'Wrote to login-app/package.json' },
  { id: 't-4', kind: 'command', text: 'npm install express mongoose cors dotenv' },
  { id: 't-5', kind: 'success', text: '+ added 68 packages in 1.8s' },
  { id: 't-6', kind: 'command', text: 'npm run dev:server' },
  { id: 't-7', kind: 'success', text: '[db] MongoDB connected: mongodb://127.0.0.1:27017/login-app' },
  { id: 't-8', kind: 'info', text: '[api] Express server listening on http://localhost:4000' },
  { id: 't-9', kind: 'command', text: 'npm run dev:client' },
  { id: 't-10', kind: 'info', text: 'VITE v6.1.0  ready in 214 ms  ->  http://localhost:5173/' },
  { id: 't-11', kind: 'http', text: '[api] POST /api/auth/login 200 OK (18ms) — dev@loginapp.io' },
  {
    id: 't-12',
    kind: 'success',
    text: '[auth] Session verified -> { ok: true, user: { email: "dev@loginapp.io" } }',
  },
  {
    id: 't-13',
    kind: 'success',
    text: '✓ Full-stack login-app running (Express + MongoDB + React)',
  },
];

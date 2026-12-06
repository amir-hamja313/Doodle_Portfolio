export type LaunchFileId =
  | '.env.production'
  | 'vite.config.ts'
  | 'vercel.json'
  | '.github/workflows/deploy.yml'
  | 'scripts/verify-launch.mjs';

export interface LaunchFileSpec {
  id: LaunchFileId;
  name: string;
  badge: 'ENV' | 'TS' | 'JSON' | 'YML' | 'MJS';
  breadcrumb: string[];
  code: string;
}

export const LAUNCH_FILES: Record<LaunchFileId, LaunchFileSpec> = {
  '.env.production': {
    id: '.env.production',
    name: '.env.production',
    badge: 'ENV',
    breadcrumb: ['cloud-sneaker', '.env.production'],
    code: `# Production runtime configuration
NODE_ENV=production
PORT=4000
CLIENT_ORIGIN=https://cloud-sneaker.app
API_BASE_URL=https://api.cloud-sneaker.app

# Managed database & signing secret (injected by host)
MONGO_URI=mongodb+srv://prod.mongodb.net/cloud-sneaker?retryWrites=true
JWT_SECRET=\${RUNTIME_JWT_SECRET}`,
  },
  'vite.config.ts': {
    id: 'vite.config.ts',
    name: 'vite.config.ts',
    badge: 'TS',
    breadcrumb: ['cloud-sneaker', 'vite.config.ts'],
    code: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'gsap'],
        },
      },
    },
  },
});`,
  },
  'vercel.json': {
    id: 'vercel.json',
    name: 'vercel.json',
    badge: 'JSON',
    breadcrumb: ['cloud-sneaker', 'vercel.json'],
    code: `{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://api.cloud-sneaker.app/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}`,
  },
  '.github/workflows/deploy.yml': {
    id: '.github/workflows/deploy.yml',
    name: 'deploy.yml',
    badge: 'YML',
    breadcrumb: ['cloud-sneaker', '.github', 'workflows', 'deploy.yml'],
    code: `name: Deploy Production

on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint && npm run build
      - run: npx vercel deploy --prod --token=\${{ secrets.VERCEL_TOKEN }}`,
  },
  'scripts/verify-launch.mjs': {
    id: 'scripts/verify-launch.mjs',
    name: 'verify-launch.mjs',
    badge: 'MJS',
    breadcrumb: ['cloud-sneaker', 'scripts', 'verify-launch.mjs'],
    code: `const SITE_URL = 'https://cloud-sneaker.app';

async function verifyDeployment() {
  const page = await fetch(SITE_URL);
  if (!page.ok) {
    throw new Error(\`Frontend unreachable: HTTP \${page.status}\`);
  }

  const healthRes = await fetch(\`\${SITE_URL}/api/health\`);
  const health = await healthRes.json();
  if (!healthRes.ok || !health.ok) {
    throw new Error('API health check failed');
  }

  const catalogRes = await fetch(\`\${SITE_URL}/api/orders/catalog\`);
  const { items } = await catalogRes.json();
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Catalog endpoint returned empty inventory');
  }

  console.log(\`[live] \${SITE_URL} verified (\${items.length} products online)\`);
}

await verifyDeployment();`,
  },
};

export type LaunchPhaseNumber = 1 | 2 | 3 | 4 | 5;

export type LaunchStep =
  | {
      type: 'phase';
      phase: LaunchPhaseNumber;
      label: string;
      pauseMs: number;
    }
  | {
      type: 'reveal-file';
      file: LaunchFileId;
      pauseMs: number;
    }
  | {
      type: 'focus';
      target: 'explorer' | 'editor';
      file?: LaunchFileId;
      pauseMs: number;
    }
  | {
      type: 'type-code';
      file: LaunchFileId;
      charIntervalMs: number;
      pauseMs: number;
    };

export const LAUNCH_SEQUENCE: LaunchStep[] = [
  // Phase 1 — Configure production environment variables
  { type: 'phase', phase: 1, label: 'Phase 1/5: Production Env', pauseMs: 280 },
  { type: 'reveal-file', file: '.env.production', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: '.env.production', pauseMs: 250 },
  { type: 'focus', target: 'editor', file: '.env.production', pauseMs: 180 },
  { type: 'type-code', file: '.env.production', charIntervalMs: 9, pauseMs: 320 },

  // Phase 2 — Prepare the production build
  { type: 'phase', phase: 2, label: 'Phase 2/5: Production Build', pauseMs: 280 },
  { type: 'reveal-file', file: 'vite.config.ts', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'vite.config.ts', pauseMs: 250 },
  { type: 'focus', target: 'editor', file: 'vite.config.ts', pauseMs: 180 },
  { type: 'type-code', file: 'vite.config.ts', charIntervalMs: 9, pauseMs: 320 },

  // Phase 3 — Configure hosting and deployment settings
  { type: 'phase', phase: 3, label: 'Phase 3/5: Hosting & Headers', pauseMs: 280 },
  { type: 'reveal-file', file: 'vercel.json', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'vercel.json', pauseMs: 250 },
  { type: 'focus', target: 'editor', file: 'vercel.json', pauseMs: 180 },
  { type: 'type-code', file: 'vercel.json', charIntervalMs: 8, pauseMs: 320 },

  // Phase 4 — Deploy the application
  { type: 'phase', phase: 4, label: 'Phase 4/5: Deploy Pipeline', pauseMs: 280 },
  { type: 'reveal-file', file: '.github/workflows/deploy.yml', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: '.github/workflows/deploy.yml', pauseMs: 250 },
  { type: 'focus', target: 'editor', file: '.github/workflows/deploy.yml', pauseMs: 180 },
  { type: 'type-code', file: '.github/workflows/deploy.yml', charIntervalMs: 8, pauseMs: 320 },

  // Phase 5 — Verify live deployment
  { type: 'phase', phase: 5, label: 'Phase 5/5: Live Verification', pauseMs: 280 },
  { type: 'reveal-file', file: 'scripts/verify-launch.mjs', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'scripts/verify-launch.mjs', pauseMs: 250 },
  { type: 'focus', target: 'editor', file: 'scripts/verify-launch.mjs', pauseMs: 180 },
  { type: 'type-code', file: 'scripts/verify-launch.mjs', charIntervalMs: 8, pauseMs: 200 },
];

export const ALL_LAUNCH_FILE_IDS: LaunchFileId[] = [
  '.env.production',
  'vite.config.ts',
  'vercel.json',
  '.github/workflows/deploy.yml',
  'scripts/verify-launch.mjs',
];

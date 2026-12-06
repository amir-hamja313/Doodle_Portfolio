export type BuildFileId =
  | 'src/models/User.js'
  | 'src/models/Sneaker.js'
  | 'src/middleware/auth.js'
  | 'src/routes/auth.js'
  | 'src/routes/orders.js'
  | 'src/server.js';

export interface BuildFileSpec {
  id: BuildFileId;
  name: string;
  folder: string;
  language: 'javascript';
  breadcrumb: string[];
  code: string;
}

export const BUILD_FILES: Record<BuildFileId, BuildFileSpec> = {
  'src/models/User.js': {
    id: 'src/models/User.js',
    name: 'User.js',
    folder: 'src/models',
    language: 'javascript',
    breadcrumb: ['cloud-sneaker-api', 'src', 'models', 'User.js'],
    code: `import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

userSchema.methods.verifyPassword = function verifyPassword(candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);`,
  },
  'src/models/Sneaker.js': {
    id: 'src/models/Sneaker.js',
    name: 'Sneaker.js',
    folder: 'src/models',
    language: 'javascript',
    breadcrumb: ['cloud-sneaker-api', 'src', 'models', 'Sneaker.js'],
    code: `import mongoose from 'mongoose';

const sneakerSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, uppercase: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "Essential Men's Shoe" },
    priceCents: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    sizes: [{ type: Number, required: true }],
  },
  { timestamps: true }
);

export const Sneaker = mongoose.model('Sneaker', sneakerSchema);`,
  },
  'src/middleware/auth.js': {
    id: 'src/middleware/auth.js',
    name: 'auth.js',
    folder: 'src/middleware',
    language: 'javascript',
    breadcrumb: ['cloud-sneaker-api', 'src', 'middleware', 'auth.js'],
    code: `import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('Missing JWT_SECRET environment variable');
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token required' });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}`,
  },
  'src/routes/auth.js': {
    id: 'src/routes/auth.js',
    name: 'auth.js',
    folder: 'src/routes',
    language: 'javascript',
    breadcrumb: ['cloud-sneaker-api', 'src', 'routes', 'auth.js'],
    code: `import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const authRouter = Router();

function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ error: 'Valid name, email, and 8+ char password required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const user = await User.create({ name, email, passwordHash: password });
    const token = signAccessToken(user);
    return res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    return next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user || !(await user.verifyPassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signAccessToken(user);
    return res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    return next(err);
  }
});`,
  },
  'src/routes/orders.js': {
    id: 'src/routes/orders.js',
    name: 'orders.js',
    folder: 'src/routes',
    language: 'javascript',
    breadcrumb: ['cloud-sneaker-api', 'src', 'routes', 'orders.js'],
    code: `import { Router } from 'express';
import { Sneaker } from '../models/Sneaker.js';
import { requireAuth } from '../middleware/auth.js';

export const ordersRouter = Router();

ordersRouter.get('/catalog', async (_req, res, next) => {
  try {
    const sneakers = await Sneaker.find({ stock: { $gt: 0 } }).sort({ createdAt: -1 }).lean();
    return res.json({ items: sneakers });
  } catch (err) {
    return next(err);
  }
});

ordersRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    const { sku, size, quantity = 1 } = req.body ?? {};
    if (!sku || !size || quantity < 1) {
      return res.status(400).json({ error: 'Valid sku, size, and quantity required' });
    }

    const updated = await Sneaker.findOneAndUpdate(
      { sku: sku.toUpperCase(), sizes: size, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({ error: 'Sneaker unavailable or insufficient stock' });
    }

    return res.status(201).json({
      order: {
        userId: req.user.id,
        sku: updated.sku,
        size,
        quantity,
        totalCents: updated.priceCents * quantity,
      },
    });
  } catch (err) {
    return next(err);
  }
});`,
  },
  'src/server.js': {
    id: 'src/server.js',
    name: 'server.js',
    folder: 'src',
    language: 'javascript',
    breadcrumb: ['cloud-sneaker-api', 'src', 'server.js'],
    code: `import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { authRouter } from './routes/auth.js';
import { ordersRouter } from './routes/orders.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);

app.use((err, _req, res, _next) => {
  console.error('[api:error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

await mongoose.connect(process.env.MONGO_URI);
app.listen(PORT, () => console.log(\`[api] Listening on http://localhost:\${PORT}\`));`,
  },
};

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
      target: 'explorer' | 'editor';
      file?: BuildFileId;
      pauseMs: number;
    }
  | {
      type: 'type-code';
      file: BuildFileId;
      charIntervalMs: number;
      pauseMs: number;
    };

export const BUILD_SEQUENCE: BuildStep[] = [
  // Phase 1 — Database Models
  { type: 'phase', phase: 1, label: 'Phase 1/5: Database Models', pauseMs: 300 },
  { type: 'reveal-file', file: 'src/models/User.js', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'src/models/User.js', pauseMs: 260 },
  { type: 'focus', target: 'editor', file: 'src/models/User.js', pauseMs: 200 },
  { type: 'type-code', file: 'src/models/User.js', charIntervalMs: 9, pauseMs: 320 },

  { type: 'reveal-file', file: 'src/models/Sneaker.js', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'src/models/Sneaker.js', pauseMs: 240 },
  { type: 'focus', target: 'editor', file: 'src/models/Sneaker.js', pauseMs: 180 },
  { type: 'type-code', file: 'src/models/Sneaker.js', charIntervalMs: 9, pauseMs: 320 },

  // Phase 2 — Auth Middleware
  { type: 'phase', phase: 2, label: 'Phase 2/5: JWT Middleware', pauseMs: 280 },
  { type: 'reveal-file', file: 'src/middleware/auth.js', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'src/middleware/auth.js', pauseMs: 240 },
  { type: 'focus', target: 'editor', file: 'src/middleware/auth.js', pauseMs: 180 },
  { type: 'type-code', file: 'src/middleware/auth.js', charIntervalMs: 9, pauseMs: 320 },

  // Phase 3 — Auth Routes
  { type: 'phase', phase: 3, label: 'Phase 3/5: Auth API Routes', pauseMs: 280 },
  { type: 'reveal-file', file: 'src/routes/auth.js', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'src/routes/auth.js', pauseMs: 240 },
  { type: 'focus', target: 'editor', file: 'src/routes/auth.js', pauseMs: 180 },
  { type: 'type-code', file: 'src/routes/auth.js', charIntervalMs: 8, pauseMs: 340 },

  // Phase 4 — Order & Catalog Business Logic
  { type: 'phase', phase: 4, label: 'Phase 4/5: Storefront Orders', pauseMs: 280 },
  { type: 'reveal-file', file: 'src/routes/orders.js', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'src/routes/orders.js', pauseMs: 240 },
  { type: 'focus', target: 'editor', file: 'src/routes/orders.js', pauseMs: 180 },
  { type: 'type-code', file: 'src/routes/orders.js', charIntervalMs: 8, pauseMs: 340 },

  // Phase 5 — Express Server Entry
  { type: 'phase', phase: 5, label: 'Phase 5/5: Express Server', pauseMs: 280 },
  { type: 'reveal-file', file: 'src/server.js', pauseMs: 180 },
  { type: 'focus', target: 'explorer', file: 'src/server.js', pauseMs: 240 },
  { type: 'focus', target: 'editor', file: 'src/server.js', pauseMs: 180 },
  { type: 'type-code', file: 'src/server.js', charIntervalMs: 9, pauseMs: 200 },
];

export const ALL_BUILD_FILE_IDS: BuildFileId[] = [
  'src/models/User.js',
  'src/models/Sneaker.js',
  'src/middleware/auth.js',
  'src/routes/auth.js',
  'src/routes/orders.js',
  'src/server.js',
];

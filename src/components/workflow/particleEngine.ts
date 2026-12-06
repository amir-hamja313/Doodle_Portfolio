export interface DeviceProfile {
  isMobile: boolean;
  isLowEnd: boolean;
  dpr: number;
  targetParticles: number;
  minParticles: number;
}

export interface ParticleBuffers {
  capacity: number;
  activeCount: number;
  normX: Float32Array;
  normY: Float32Array;
  tx: Float32Array;
  ty: Float32Array;
  px: Float32Array;
  py: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  colors: Uint32Array;
}

export function detectDeviceProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isLowEnd: false,
      dpr: 1,
      targetParticles: 10000,
      minParticles: 4000,
    };
  }

  const isMobile = window.innerWidth <= 820;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const isLowEnd = isMobile && (cores <= 4 || (typeof mem === 'number' && mem < 4));

  if (!isMobile) {
    const targetParticles = cores >= 8 ? 13500 : 10000;
    return {
      isMobile: false,
      isLowEnd: false,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      targetParticles,
      minParticles: 5000,
    };
  }

  if (isLowEnd) {
    return {
      isMobile: true,
      isLowEnd: true,
      dpr: 1,
      targetParticles: 1800,
      minParticles: 900,
    };
  }

  return {
    isMobile: true,
    isLowEnd: false,
    dpr: Math.min(window.devicePixelRatio || 1, 1.5),
    targetParticles: 4200,
    minParticles: 2000,
  };
}

function seededUnit(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function sampleImageToBuffers(
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  targetBudget: number,
): ParticleBuffers {
  const sampleW = 240;
  const aspect = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1.35;
  const sampleH = Math.max(80, Math.round(sampleW / aspect));

  const offscreen = document.createElement('canvas');
  offscreen.width = sampleW;
  offscreen.height = sampleH;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) {
    throw new Error('Could not create 2D sampling context');
  }

  octx.clearRect(0, 0, sampleW, sampleH);
  octx.drawImage(img, 0, 0, sampleW, sampleH);
  const { data } = octx.getImageData(0, 0, sampleW, sampleH);

  // First pass: count opaque pixels to compute deterministic stride
  let opaqueCount = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 28) opaqueCount += 1;
  }

  const stride = Math.max(1, Math.floor(opaqueCount / targetBudget));
  const capacity = Math.min(
    targetBudget,
    Math.max(1, Math.ceil(opaqueCount / stride)),
  );

  const normX = new Float32Array(capacity);
  const normY = new Float32Array(capacity);
  const tx = new Float32Array(capacity);
  const ty = new Float32Array(capacity);
  const px = new Float32Array(capacity);
  const py = new Float32Array(capacity);
  const vx = new Float32Array(capacity);
  const vy = new Float32Array(capacity);
  const colors = new Uint32Array(capacity);

  // Fit image centered inside ~76% of the canvas
  const boxScale = Math.min((canvasWidth * 0.78) / sampleW, (canvasHeight * 0.78) / sampleH);
  const drawW = sampleW * boxScale;
  const drawH = sampleH * boxScale;
  const offsetX = (canvasWidth - drawW) * 0.5;
  const offsetY = (canvasHeight - drawH) * 0.5;

  let seen = 0;
  let idx = 0;

  for (let y = 0; y < sampleH && idx < capacity; y += 1) {
    for (let x = 0; x < sampleW && idx < capacity; x += 1) {
      const p = (y * sampleW + x) * 4;
      const a = data[p + 3];
      if (a <= 28) continue;

      if (seen % stride === 0) {
        const targetX = offsetX + x * boxScale;
        const targetY = offsetY + y * boxScale;

        normX[idx] = targetX / Math.max(1, canvasWidth);
        normY[idx] = targetY / Math.max(1, canvasHeight);
        tx[idx] = targetX;
        ty[idx] = targetY;

        // Start already at target until scatter phase runs, or scatter immediately
        px[idx] = targetX;
        py[idx] = targetY;

        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        // Little-endian ABGR packed Uint32 for ImageData
        colors[idx] = (0xff << 24) | (b << 16) | (g << 8) | r;
        idx += 1;
      }
      seen += 1;
    }
  }

  return {
    capacity: idx,
    activeCount: idx,
    normX,
    normY,
    tx,
    ty,
    px,
    py,
    vx,
    vy,
    colors,
  };
}

export function remapTargets(
  buffers: ParticleBuffers,
  canvasWidth: number,
  canvasHeight: number,
  snapToTarget: boolean,
): void {
  const n = buffers.capacity;
  for (let i = 0; i < n; i += 1) {
    const nx = buffers.normX[i] * canvasWidth;
    const ny = buffers.normY[i] * canvasHeight;
    buffers.tx[i] = nx;
    buffers.ty[i] = ny;
    if (snapToTarget) {
      buffers.px[i] = nx;
      buffers.py[i] = ny;
      buffers.vx[i] = 0;
      buffers.vy[i] = 0;
    }
  }
}

export function scatterBuffers(
  buffers: ParticleBuffers,
  canvasWidth: number,
  canvasHeight: number,
): void {
  const n = buffers.capacity;
  for (let i = 0; i < n; i += 1) {
    const rx = seededUnit(i * 13 + 7);
    const ry = seededUnit(i * 29 + 41);
    buffers.px[i] = rx * canvasWidth;
    buffers.py[i] = ry * canvasHeight;
    buffers.vx[i] = (rx - 0.5) * 14;
    buffers.vy[i] = (ry - 0.5) * 14;
  }
}

export function renderParticlesToBuffer(
  frameBuf: Uint32Array,
  bufWidth: number,
  bufHeight: number,
  buffers: ParticleBuffers,
  particleSize: number,
): void {
  frameBuf.fill(0);
  const count = buffers.activeCount;
  const maxX = bufWidth - particleSize;
  const maxY = bufHeight - particleSize;

  if (particleSize <= 1) {
    for (let i = 0; i < count; i += 1) {
      const x = buffers.px[i] | 0;
      const y = buffers.py[i] | 0;
      if (x >= 0 && x < bufWidth && y >= 0 && y < bufHeight) {
        frameBuf[y * bufWidth + x] = buffers.colors[i];
      }
    }
    return;
  }

  for (let i = 0; i < count; i += 1) {
    const x = buffers.px[i] | 0;
    const y = buffers.py[i] | 0;
    if (x < 0 || x > maxX || y < 0 || y > maxY) continue;
    const c = buffers.colors[i];
    const row0 = y * bufWidth + x;
    frameBuf[row0] = c;
    frameBuf[row0 + 1] = c;
    const row1 = row0 + bufWidth;
    frameBuf[row1] = c;
    frameBuf[row1 + 1] = c;
    if (particleSize >= 3) {
      frameBuf[row0 + 2] = c;
      frameBuf[row1 + 2] = c;
      const row2 = row1 + bufWidth;
      frameBuf[row2] = c;
      frameBuf[row2 + 1] = c;
      frameBuf[row2 + 2] = c;
    }
  }
}

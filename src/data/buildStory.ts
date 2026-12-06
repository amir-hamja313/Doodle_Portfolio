export type ParticlePhase =
  | 'loading'
  | 'sampling'
  | 'scattering'
  | 'interactive'
  | 'reconstructing'
  | 'complete';

export interface ParticleLogLine {
  id: string;
  kind: 'command' | 'info' | 'metric' | 'success';
  text: string;
}

export const PARTICLE_SOURCE_IMAGE =
  '/assets/Orange%20and%20Cream%20Athletic%20Sneaker.png';

export const PARTICLE_PHASE_LABELS: Record<ParticlePhase, string> = {
  loading: '1/6 · Loading Source Image',
  sampling: '2/6 · Sampling Pixel Targets',
  scattering: '3/6 · Scattering Particles',
  interactive: '4/6 · Pointer Force Field',
  reconstructing: '5/6 · Reconstructing Image',
  complete: '6/6 · Reconstruction Complete',
};

export const PARTICLE_ENGINE_CODE = `// particleEngine.ts — TypedArray Canvas 2D Reconstruction
const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
const ctx = canvas.getContext('2d', { alpha: true });

// 1. Sample non-transparent pixels from source image
const { data, width, height } = offscreenCtx.getImageData(0, 0, sw, sh);
const px = new Float32Array(count);
const py = new Float32Array(count);
const vx = new Float32Array(count);
const vy = new Float32Array(count);
const tx = new Float32Array(count);
const ty = new Float32Array(count);
const colors = new Uint32Array(count);

// 2. Scatter particles with deterministic PRNG
for (let i = 0; i < count; i++) {
  px[i] = rand(i) * canvasWidth;
  py[i] = rand(i + 97) * canvasHeight;
}

// 3. Pointer repulsion + spring attraction loop
function step(pointerX: number, pointerY: number, active: boolean) {
  frameBuf.fill(0);
  for (let i = 0; i < activeCount; i++) {
    if (active) {
      const dx = px[i] - pointerX;
      const dy = py[i] - pointerY;
      const distSq = dx * dx + dy * dy;
      if (distSq < radiusSq && distSq > 1) {
        const push = (1 - distSq / radiusSq) * 9.5;
        vx[i] += (dx / Math.sqrt(distSq)) * push;
        vy[i] += (dy / Math.sqrt(distSq)) * push;
      }
    }
    vx[i] = (vx[i] + (tx[i] - px[i]) * 0.085) * 0.82;
    vy[i] = (vy[i] + (ty[i] - py[i]) * 0.085) * 0.82;
    px[i] += vx[i];
    py[i] += vy[i];
    drawPixel2x2(frameBuf, px[i] | 0, py[i] | 0, colors[i]);
  }
  ctx.putImageData(imageData, 0, 0);
}`;

export const PARTICLE_PHASE_LINE_HIGHLIGHT: Record<ParticlePhase, number> = {
  loading: 2,
  sampling: 6,
  scattering: 16,
  interactive: 25,
  reconstructing: 35,
  complete: 41,
};

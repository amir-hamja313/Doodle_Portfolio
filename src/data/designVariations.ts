export type SneakerLayerId =
  | 'frame'
  | 'header'
  | 'background'
  | 'clouds'
  | 'typography'
  | 'sneaker'
  | 'controls';

export interface SneakerLayerMeta {
  id: SneakerLayerId;
  name: string;
  kind: string;
}

export interface SneakerInspectorState {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: string;
  fontSize: string;
  fontWeight: string;
  radius: number;
  opacity: string;
  fill: string;
  fillLabel: string;
}

export const SNEAKER_LAYERS: SneakerLayerMeta[] = [
  { id: 'controls', name: 'CTA & Play Arc', kind: 'Comp' },
  { id: 'sneaker', name: 'Sneaker PNG', kind: 'Img' },
  { id: 'typography', name: 'CLOUD + Labels', kind: 'Text' },
  { id: 'clouds', name: 'Cloud Pack PNG', kind: 'Img' },
  { id: 'background', name: 'Orange Sunset', kind: 'Fill' },
  { id: 'header', name: 'Top Navigation', kind: 'Auto' },
  { id: 'frame', name: 'Landing Frame', kind: 'Frame' },
];

export const INSPECTOR_BY_LAYER: Record<SneakerLayerId, SneakerInspectorState> = {
  frame: {
    label: 'Landing Frame',
    x: 0,
    y: 0,
    w: 1440,
    h: 900,
    rotation: '0°',
    fontSize: '—',
    fontWeight: '—',
    radius: 24,
    opacity: '100%',
    fill: '#1B110D',
    fillLabel: '#1B110D',
  },
  header: {
    label: 'Top Navigation',
    x: 0,
    y: 0,
    w: 1440,
    h: 72,
    rotation: '0°',
    fontSize: '12px',
    fontWeight: '600',
    radius: 0,
    opacity: '100%',
    fill: '#FAF4EE',
    fillLabel: '#FAF4EE',
  },
  background: {
    label: 'Orange Sunset',
    x: 0,
    y: 72,
    w: 1440,
    h: 828,
    rotation: '0°',
    fontSize: '—',
    fontWeight: '—',
    radius: 24,
    opacity: '100%',
    fill: 'linear-gradient(180deg, #5C1903, #EA641B)',
    fillLabel: '#5C1903 → #EA641B',
  },
  clouds: {
    label: 'Cloud Pack PNG',
    x: 0,
    y: 118,
    w: 1440,
    h: 782,
    rotation: '0°',
    fontSize: '—',
    fontWeight: '—',
    radius: 0,
    opacity: '94%',
    fill: '#F97316',
    fillLabel: 'Sunset Cloud PNG',
  },
  typography: {
    label: 'CLOUD + Labels',
    x: 210,
    y: 235,
    w: 1020,
    h: 310,
    rotation: '0°',
    fontSize: '210px',
    fontWeight: '700',
    radius: 0,
    opacity: '100%',
    fill: '#FFF3E6',
    fillLabel: '#FFFDF9 → #FFC89B',
  },
  sneaker: {
    label: 'Sneaker PNG',
    x: 385,
    y: 310,
    w: 640,
    h: 410,
    rotation: '-6°',
    fontSize: '—',
    fontWeight: '—',
    radius: 0,
    opacity: '100%',
    fill: '#EA641B',
    fillLabel: 'Athletic Sneaker PNG',
  },
  controls: {
    label: 'CTA & Play Arc',
    x: 1048,
    y: 505,
    w: 176,
    h: 48,
    rotation: '0°',
    fontSize: '14px',
    fontWeight: '600',
    radius: 999,
    opacity: '100%',
    fill: '#141414',
    fillLabel: '#141414',
  },
};

export const SNEAKER_ASSETS = {
  sneakerSrc: '/assets/Orange%20and%20Cream%20Athletic%20Sneaker.png',
  cloudsSrc: '/assets/Orange-Gold%20Sunset%20Cloud%20Pack.png',
  referenceSrc: '/assets/Orange%20Cloud%20Sneaker%20Showcase%20_Raference.png',
} as const;

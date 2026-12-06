export type SelectedLayerId =
  | 'frame'
  | 'form'
  | 'heading'
  | 'components'
  | null;

export interface LoginVariation {
  id: 'A' | 'B' | 'C';
  name: string;
  frameWidth: number;
  frameHeight: number;
  frameBg: string;
  frameRadius: number;
  hasSplitPanel: boolean;
  splitPanelBg: string;
  formX: number;
  formY: number;
  formWidth: number;
  formAlign: 'center' | 'left';
  formGap: number;
  headingText: string;
  headingSize: number;
  headingWeight: number;
  headingColor: string;
  inputHeight: number;
  inputRadius: number;
  inputBorder: string;
  buttonBg: string;
  buttonColor: string;
  buttonRadius: number;
  buttonHeight: number;
}

export const INITIAL_LOGIN_STATE: LoginVariation = {
  id: 'A',
  name: 'Initial Wireframe',
  frameWidth: 380,
  frameHeight: 300,
  frameBg: '#F3F4F6',
  frameRadius: 6,
  hasSplitPanel: false,
  splitPanelBg: '#EDE9FE',
  formX: 0,
  formY: 0,
  formWidth: 230,
  formAlign: 'center',
  formGap: 10,
  headingText: 'Sign in',
  headingSize: 18,
  headingWeight: 500,
  headingColor: '#374151',
  inputHeight: 30,
  inputRadius: 4,
  inputBorder: '#D1D5DB',
  buttonBg: '#3B82F6',
  buttonColor: '#FFFFFF',
  buttonRadius: 4,
  buttonHeight: 32,
};

export const DESIGN_VARIATIONS: LoginVariation[] = [
  {
    id: 'A',
    name: 'Centred Minimal',
    frameWidth: 400,
    frameHeight: 310,
    frameBg: '#FAF9F6',
    frameRadius: 12,
    hasSplitPanel: false,
    splitPanelBg: '#EDE9FE',
    formX: 0,
    formY: 0,
    formWidth: 256,
    formAlign: 'center',
    formGap: 13,
    headingText: 'Welcome back',
    headingSize: 24,
    headingWeight: 700,
    headingColor: '#171717',
    inputHeight: 36,
    inputRadius: 8,
    inputBorder: '#D6D3CD',
    buttonBg: '#171717',
    buttonColor: '#FAF9F6',
    buttonRadius: 8,
    buttonHeight: 38,
  },
  {
    id: 'B',
    name: 'Split-Screen Studio',
    frameWidth: 440,
    frameHeight: 316,
    frameBg: '#FFFFFF',
    frameRadius: 14,
    hasSplitPanel: true,
    splitPanelBg: '#EDE9FE',
    formX: -78,
    formY: 0,
    formWidth: 212,
    formAlign: 'left',
    formGap: 12,
    headingText: 'Sign in',
    headingSize: 25,
    headingWeight: 700,
    headingColor: '#171717',
    inputHeight: 35,
    inputRadius: 9,
    inputBorder: '#DDD6FE',
    buttonBg: '#6D4AFF',
    buttonColor: '#FFFFFF',
    buttonRadius: 9,
    buttonHeight: 37,
  },
  {
    id: 'C',
    name: 'Editorial Left',
    frameWidth: 410,
    frameHeight: 312,
    frameBg: '#F4F7F5',
    frameRadius: 10,
    hasSplitPanel: false,
    splitPanelBg: '#B8DCCB',
    formX: -48,
    formY: 2,
    formWidth: 252,
    formAlign: 'left',
    formGap: 12,
    headingText: 'Workspace login',
    headingSize: 27,
    headingWeight: 700,
    headingColor: '#111827',
    inputHeight: 36,
    inputRadius: 6,
    inputBorder: '#9CA3AF',
    buttonBg: '#0F766E',
    buttonColor: '#FFFFFF',
    buttonRadius: 6,
    buttonHeight: 38,
  },
];

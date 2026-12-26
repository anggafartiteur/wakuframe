export interface WakuframeConfig {
  brandName: string;
  brandShort: string;
  tagline: string;
  version: string;
  copyrightYear: string;
  [key: string]: string;
}

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger';

export interface ToastOptions {
  title?: string;
  message?: string;
  variant?: ToastVariant;
  duration?: number;
}

export type WakuframeRoot = ParentNode | Document | Element;

export interface WakuframePlugin {
  init?: (root?: WakuframeRoot) => void;
  destroy?: (root?: WakuframeRoot) => void;
}

export type WakuframeEventName =
  | 'wk:sidebar:open'
  | 'wk:sidebar:close'
  | 'wk:dropdown:open'
  | 'wk:dropdown:close'
  | 'wk:modal:open'
  | 'wk:modal:close'
  | 'wk:tab:change'
  | 'wk:toast:show'
  | 'wk:theme-change';

export type ThemePalette = 'pop' | 'candy' | 'acid';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeHue =
  | 'blue'
  | 'azure'
  | 'indigo'
  | 'purple'
  | 'pink'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'lime'
  | 'green'
  | 'teal'
  | 'cyan';

export type ThemeFont =
  | 'system'
  | 'space-grotesk'
  | 'plus-jakarta'
  | 'outfit'
  | 'bricolage'
  | 'ibm-plex'
  | 'jetbrains-mono';
export type ThemeRadius = '0' | '4' | '8' | '12';

export interface ThemeOptions {
  palette?: ThemePalette;
  mode?: ThemeMode;
  primary?: ThemeHue | null;
  secondary?: ThemeHue | null;
  font?: ThemeFont;
  radius?: ThemeRadius | number;
}

export interface ThemeState {
  palette: ThemePalette;
  mode: ThemeMode;
  resolvedMode: 'light' | 'dark';
  primary: ThemeHue | null;
  secondary: ThemeHue | null;
  font: ThemeFont;
  radius: ThemeRadius;
}

export interface WakuframeThemeApi {
  readonly PALETTES: ThemePalette[];
  readonly MODES: ThemeMode[];
  readonly HUES: ThemeHue[];
  readonly FONTS: ThemeFont[];
  readonly RADII: ThemeRadius[];
  readonly FONT_URLS: Record<string, string>;
  get: () => ThemeState;
  set: (options: ThemeOptions) => ThemeState;
  reset: () => ThemeState;
}

export interface WakuframeEventMap {
  'wk:sidebar:open': CustomEvent<{ sidebar: HTMLElement; trigger: HTMLElement | null }>;
  'wk:sidebar:close': CustomEvent<{ sidebar: HTMLElement }>;
  'wk:dropdown:open': CustomEvent<{ dropdown: HTMLElement }>;
  'wk:dropdown:close': CustomEvent<{ dropdown: HTMLElement }>;
  'wk:modal:open': CustomEvent<{ modal: HTMLElement }>;
  'wk:modal:close': CustomEvent<{ modal: HTMLElement }>;
  'wk:tab:change': CustomEvent<{ tab: HTMLElement; panel: HTMLElement | null; container: HTMLElement }>;
  'wk:toast:show': CustomEvent<{
    toast: HTMLElement;
    title: string;
    message: string;
    variant: ToastVariant;
    duration: number;
  }>;
  'wk:theme-change': CustomEvent<ThemeState>;
}

export interface WakuframeThemePanelApi {
  strings: Record<string, Record<string, unknown>>;
  open: () => void;
  close: () => void;
  mount: (container: Element) => void;
}

export interface WakuframeApi {
  config: WakuframeConfig;
  iconNames: string[];
  applyConfig: (root?: WakuframeRoot) => void;
  initIcons: () => void;
  initSidebar: (root?: WakuframeRoot) => void;
  destroySidebar?: (root?: WakuframeRoot) => void;
  initDropdowns: (root?: WakuframeRoot) => void;
  destroyDropdowns?: (root?: WakuframeRoot) => void;
  initModals: (root?: WakuframeRoot) => void;
  destroyModals?: (root?: WakuframeRoot) => void;
  openModal: (idOrEl: string | Element) => void;
  closeModal: (el?: string | Element | null) => void;
  initTabs: (root?: WakuframeRoot) => void;
  destroyTabs?: (root?: WakuframeRoot) => void;
  initToasts: (root?: WakuframeRoot) => void;
  destroyToasts?: (root?: WakuframeRoot) => void;
  toast: (options?: ToastOptions) => HTMLDivElement | null;
  initTooltips: () => void;
  destroyTooltips?: (root?: WakuframeRoot) => void;
  register: (name: string, plugin: WakuframePlugin) => void;
  init: (root?: WakuframeRoot) => void;
  destroy: (root?: WakuframeRoot) => void;
  theme?: WakuframeThemeApi;
  themePanel?: WakuframeThemePanelApi;
}

export declare const config: WakuframeConfig;
export declare const iconNames: string[];
export declare const applyConfig: WakuframeApi['applyConfig'];
export declare const initIcons: WakuframeApi['initIcons'];
export declare const initSidebar: WakuframeApi['initSidebar'];
export declare const initDropdowns: WakuframeApi['initDropdowns'];
export declare const initModals: WakuframeApi['initModals'];
export declare const openModal: WakuframeApi['openModal'];
export declare const closeModal: WakuframeApi['closeModal'];
export declare const initTabs: WakuframeApi['initTabs'];
export declare const initToasts: WakuframeApi['initToasts'];
export declare const toast: WakuframeApi['toast'];
export declare const initTooltips: WakuframeApi['initTooltips'];
export declare const register: WakuframeApi['register'];
export declare const init: WakuframeApi['init'];
export declare const destroy: WakuframeApi['destroy'];

declare const Wakuframe: WakuframeApi;
export default Wakuframe;

declare global {
  interface Window {
    Wakuframe: WakuframeApi;
  }
}

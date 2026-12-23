import type { CSSProperties } from 'react';
import type { WidgetTheme } from '../components/primitives/ThemedContainer';

export type ThemeTone = 'light' | 'dark';

/** How one placed widget departs from its display. Everything unset follows the display. */
export interface WidgetAppearance {
  /** Keeps the widget in one tone while the display changes. */
  mode?: ThemeTone;
  /** Colours used while the widget is light or dark. */
  light?: Partial<WidgetTheme>;
  dark?: Partial<WidgetTheme>;
}

type Rgb = [number, number, number];
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
// Widgets append an alpha pair to theme colours, so stored ones have all six digits.
const STORED_HEX = /^#[0-9a-f]{6}$/i;
const THEME_KEYS = ['primary', 'accent', 'background'] as const;

function parseHex(color: string): Rgb | null {
  let hex = HEX.exec(color.trim())?.[1];
  if (!hex) return null;
  if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
  return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Rgb;
}

function luminance(color: string): number | null {
  const rgb = parseHex(color);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two hex colours, or null when either is not one. */
export function contrastRatio(a: string, b: string): number | null {
  const first = luminance(a);
  const second = luminance(b);
  if (first === null || second === null) return null;
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/**
 * The text colour to use on `surface`: `preferred` while it reaches `minimum`
 * (3:1, the limit for large text), otherwise near-black or white, whichever is
 * clearer. Colours that cannot be measured are left as they are.
 */
export function readableText(surface: string, preferred?: string, minimum = 3): string {
  if (preferred) {
    const ratio = contrastRatio(surface, preferred);
    if (ratio === null || ratio >= minimum) return preferred;
  }
  return (contrastRatio(surface, '#ffffff') ?? 21) >= (contrastRatio(surface, '#111111') ?? 0) ? '#ffffff' : '#111111';
}

/** `amount` (0–1) of `top` over `under`. A colour that is not hex leaves `under` as it is. */
export function mixColors(top: string, under: string, amount: number): string {
  const a = parseHex(top);
  const b = parseHex(under);
  if (!a || !b) return under;
  return `#${a.map((channel, i) => Math.round(channel * amount + b[i] * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;
}

export function themeTone(theme: WidgetTheme): ThemeTone {
  return readableText(theme.background) === '#ffffff' ? 'dark' : 'light';
}

function towards(color: string, end: string, background: string, minimum: number): string {
  for (let amount = 0; amount < 1; amount += 0.05) {
    const next = mixColors(end, color, amount);
    if ((contrastRatio(next, background) ?? minimum) >= minimum) return next;
  }
  return end;
}

/**
 * The display's colours in one tone. The theme itself serves its own tone;
 * `counterpart` serves the other when it is set. Without one, the other tone is
 * derived: the brand hue tints the background, and the accent moves until text
 * in it can be read there.
 */
export function themeForTone(theme: WidgetTheme, tone?: ThemeTone, counterpart?: WidgetTheme): WidgetTheme {
  if (!tone || themeTone(theme) === tone) return theme;
  if (counterpart && themeTone(counterpart) === tone) return counterpart;
  const background = tone === 'light' ? mixColors(theme.primary, '#ffffff', 0.08) : mixColors(theme.primary, '#080b10', 0.3);
  return {
    background,
    primary: tone === 'light' ? theme.primary : towards(theme.primary, '#000000', '#ffffff', 7),
    accent: towards(theme.accent, tone === 'light' ? '#000000' : '#ffffff', background, 4.5),
  };
}

/** The colours one widget draws with, given its display's current colours. */
export function widgetTheme(theme: WidgetTheme, appearance?: WidgetAppearance, counterpart?: WidgetTheme): WidgetTheme {
  if (!appearance) return theme;
  const tone = appearance.mode ?? themeTone(theme);
  const base = themeForTone(theme, tone, counterpart);
  const colors = appearance[tone];
  return colors ? { ...base, ...colors } : base;
}

/**
 * What a widget's frame needs for its colours: a surface of its own when its
 * background is not the display's, and ink that can be read there. Colours
 * chosen for this widget are also given as `--widget-surface` and
 * `--widget-accent`, for widgets that otherwise draw on a panel of a fixed colour.
 */
export function widgetSurfaceStyle(display: WidgetTheme, theme: WidgetTheme, appearance?: WidgetAppearance): CSSProperties {
  const own = appearance?.[themeTone(theme)];
  return {
    ...inkStyle(theme.background),
    ...(own?.background ? { '--widget-surface': theme.background } : null),
    ...(own?.accent ? { '--widget-accent': theme.accent } : null),
    ...(theme.background.toLowerCase() === display.background.toLowerCase()
      ? null
      : { backgroundColor: theme.background, borderRadius: 16 }),
  } as CSSProperties;
}

/**
 * Text and hairlines in widgets are written as white (`text-white/60`,
 * `bg-white/10`). Tailwind resolves those through `--color-white`, so on a light
 * surface that name stands for near-black. `--widget-ink` is the same colour for
 * inline styles. Set `DARK_SURFACE` where white is meant, such as over a photo.
 */
export function inkStyle(surface: string): CSSProperties {
  const ink = readableText(surface, '#ffffff');
  return { '--color-white': ink, '--widget-ink': ink } as CSSProperties;
}
export const DARK_SURFACE = inkStyle('#000000');

const isTheme = (value: unknown): value is WidgetTheme =>
  typeof value === 'object' && value !== null && THEME_KEYS.every((key) => STORED_HEX.test(String((value as Record<string, unknown>)[key])));

/** A stored counterpart palette, or undefined when it is not complete. */
export function normalizeCounterTheme(value: unknown): WidgetTheme | undefined {
  return isTheme(value) ? { primary: value.primary, accent: value.accent, background: value.background } : undefined;
}

/** A stored widget appearance without anything unknown, or undefined when nothing is left. */
export function normalizeWidgetAppearance(value: unknown): WidgetAppearance | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const raw = value as Record<string, unknown>;
  const result: WidgetAppearance = {};
  if (raw.mode === 'light' || raw.mode === 'dark') result.mode = raw.mode;
  for (const tone of ['light', 'dark'] as const) {
    const stored = raw[tone];
    if (typeof stored !== 'object' || stored === null) continue;
    const colors: Partial<WidgetTheme> = {};
    for (const key of THEME_KEYS) {
      const color = (stored as Record<string, unknown>)[key];
      if (typeof color === 'string' && STORED_HEX.test(color)) colors[key] = color;
    }
    if (Object.keys(colors).length > 0) result[tone] = colors;
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

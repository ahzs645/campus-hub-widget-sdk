import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  inkStyle,
  normalizeCounterTheme,
  normalizeWidgetAppearance,
  themeForTone,
  themeTone,
  widgetSurfaceStyle,
  widgetTheme,
} from './appearance';

const dark = { primary: '#035642', accent: '#b79527', background: '#022b21' };
const light = { primary: '#035642', accent: '#8a5a00', background: '#f4f7f6' };
const presets = [
  dark,
  light,
  { primary: '#8C1D40', accent: '#FFC627', background: '#2A0F1F' },
  { primary: '#0f0f0f', accent: '#ffffff', background: '#000000' },
  { primary: '#1a1040', accent: '#9b59b6', background: '#0d0a20' },
  { primary: '#ffd000', accent: '#ffee99', background: '#ffffff' },
];

describe('light and dark', () => {
  it('keeps a theme as it is in its own tone, or when no tone is asked for', () => {
    expect(themeForTone(dark, 'dark')).toBe(dark);
    expect(themeForTone(light, 'light')).toBe(light);
    expect(themeForTone(dark)).toBe(dark);
  });

  it.each(presets)('derives readable colours in both tones from $primary on $background', (theme) => {
    for (const tone of ['light', 'dark'] as const) {
      const result = themeForTone(theme, tone);
      expect(themeTone(result)).toBe(tone);
      if (result !== theme) expect(contrastRatio(result.accent, result.background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('uses a set counterpart only for the tone it has', () => {
    expect(themeForTone(dark, 'light', light)).toBe(light);
    expect(themeForTone(dark, 'light', { ...dark, accent: '#ffffff' })).toEqual(themeForTone(dark, 'light'));
  });

  it('gives one widget its own tone and colours', () => {
    expect(widgetTheme(dark, undefined)).toBe(dark);
    expect(widgetTheme(dark, { mode: 'light' }, light)).toBe(light);
    expect(widgetTheme(light, { mode: 'dark' }, dark)).toBe(dark);
    const own = { light: { accent: '#aa0000' }, dark: { background: '#000033' } };
    expect(widgetTheme(dark, own)).toEqual({ ...dark, background: '#000033' });
    expect(widgetTheme(light, own)).toEqual({ ...light, accent: '#aa0000' });
  });

  it('paints a surface only for a background of its own', () => {
    expect(widgetSurfaceStyle(dark, dark)).not.toHaveProperty('backgroundColor');
    expect(widgetSurfaceStyle(dark, light)).toMatchObject({ backgroundColor: light.background, '--color-white': '#111111' });
  });

  it('names the colours chosen for one widget, not those of its display', () => {
    const own = { dark: { background: '#000033' } };
    expect(widgetSurfaceStyle(dark, widgetTheme(dark, own), own)).toMatchObject({ '--widget-surface': '#000033' });
    expect(widgetSurfaceStyle(dark, widgetTheme(dark, own), own)).not.toHaveProperty('--widget-accent');
    expect(widgetSurfaceStyle(light, widgetTheme(light, own), own)).not.toHaveProperty('--widget-surface');
    expect(widgetSurfaceStyle(dark, light, { mode: 'light' })).not.toHaveProperty('--widget-surface');
  });

  it('keeps white text wherever it can be read', () => {
    expect(inkStyle('#022b21')).toMatchObject({ '--widget-ink': '#ffffff' });
    expect(inkStyle('#e1eaf2')).toMatchObject({ '--widget-ink': '#111111' });
    expect(inkStyle('rgba(0, 0, 0, 0.4)')).toMatchObject({ '--widget-ink': '#ffffff' });
  });

  it('drops anything stored that it does not know', () => {
    expect(normalizeWidgetAppearance({ mode: 'neon', light: { accent: 'red' }, dark: null })).toBeUndefined();
    expect(normalizeWidgetAppearance({ mode: 'dark', dark: { accent: '#112233', ink: '#fff' } })).toEqual({
      mode: 'dark',
      dark: { accent: '#112233' },
    });
    expect(normalizeCounterTheme({ primary: '#112233' })).toBeUndefined();
    expect(normalizeCounterTheme({ ...light, extra: 1 })).toEqual(light);
  });
});

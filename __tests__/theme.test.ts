import { contrastRatio, themes } from '../src/theme';

describe.each(Object.entries(themes))('%s theme contrast', (_name, t) => {
  test.each([
    ['onSurface/surface', t.onSurface, t.surface],
    ['onSurface/background', t.onSurface, t.background],
    ['muted/surface', t.muted, t.surface],
    ['muted/background', t.muted, t.background],
    ['onPrimary/primary', t.onPrimary, t.primary],
    ['onSecondary/secondary', t.onSecondary, t.secondary],
    ['error/surface', t.error, t.surface],
    ['error/background', t.error, t.background],
  ])('text %s >= 4.5:1', (_pair, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  test.each([
    ['switchTrackOn/background', t.switchTrackOn, t.background],
    ['switchTrackOff/background', t.switchTrackOff, t.background],
    ['border/surface', t.border, t.surface],
    ['border/background', t.border, t.background],
  ])('non-text %s >= 3:1', (_pair, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});

test('contrastRatio matches known values', () => {
  expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  expect(contrastRatio('#000000', '#000000')).toBeCloseTo(1, 5);
});

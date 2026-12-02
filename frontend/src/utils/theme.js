function parseHexRgb(hex) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

function toHexRgb({ r, g, b }) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function mixRgb(c1, c2, weightC2) {
  const w1 = 1 - weightC2;
  return {
    r: c1.r * w1 + c2.r * weightC2,
    g: c1.g * w1 + c2.g * weightC2,
    b: c1.b * w1 + c2.b * weightC2,
  };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(c1, c2) {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function ensureAccessibleText(baseRgb, worstCaseBgRgb, targetRgb, minRatio = 5.4) {
  if (contrastRatio(baseRgb, worstCaseBgRgb) >= minRatio) {
    return toHexRgb(baseRgb);
  }
  for (let i = 1; i <= 40; i++) {
    const candidate = mixRgb(baseRgb, targetRgb, i / 40);
    if (contrastRatio(candidate, worstCaseBgRgb) >= minRatio) {
      return toHexRgb(candidate);
    }
  }
  return toHexRgb(targetRgb);
}

/**
 * Apple Tahoe Multi-Tenant Color Engine
 * Injects --tenant-accent, WCAG AA --tenant-accent-fg, and WCAG-guaranteed
 * Light/Dark text tokens (--tenant-accent-text-light / --tenant-accent-text-dark) onto <html>.
 */
export function applyTenantTheme(primaryHex = '#18181B', secondaryHex) {
  if (typeof document === 'undefined') return;
  const normalized =
    typeof primaryHex === 'string' && /^#[0-9a-fA-F]{3}$/.test(primaryHex.trim())
      ? `#${primaryHex.trim()[1]}${primaryHex.trim()[1]}${primaryHex.trim()[2]}${primaryHex.trim()[2]}${primaryHex.trim()[3]}${primaryHex.trim()[3]}`
      : primaryHex?.trim();

  const hex = /^#[0-9a-fA-F]{6}$/.test(normalized) ? normalized.toUpperCase() : '#18181B';
  const baseRgb = parseHexRgb(hex);

  // Choose black vs white foreground with highest WCAG contrast on solid accent fill
  const darkFg = { r: 17, g: 17, b: 19 };
  const whiteFg = { r: 255, g: 255, b: 255 };
  const fg = contrastRatio(baseRgb, darkFg) >= contrastRatio(baseRgb, whiteFg) ? '#111113' : '#FFFFFF';

  // Worst-case tinted badge/nav backgrounds in Light (#FFFFFF + 14% accent) & Dark (#1C1C1E + 22% accent)
  const lightBadgeBg = mixRgb({ r: 255, g: 255, b: 255 }, baseRgb, 0.14);
  const darkBadgeBg = mixRgb({ r: 28, g: 28, b: 30 }, baseRgb, 0.22);

  const textLight = ensureAccessibleText(baseRgb, lightBadgeBg, { r: 17, g: 17, b: 19 }, 5.8);
  const textDark = ensureAccessibleText(baseRgb, darkBadgeBg, { r: 245, g: 245, b: 247 }, 6.0);

  const root = document.documentElement;
  root.style.setProperty('--tenant-accent', hex);
  root.style.setProperty('--tenant-accent-fg', fg);
  root.style.setProperty('--tenant-accent-text-light', textLight);
  root.style.setProperty('--tenant-accent-text-dark', textDark);
  // Keep legacy variable aliases synced for backwards compatibility
  root.style.setProperty('--color-tenant-theme', hex);

  if (secondaryHex && /^#[0-9a-fA-F]{6}$/.test(secondaryHex)) {
    root.style.setProperty('--tenant-secondary', secondaryHex);
  } else {
    root.style.removeProperty('--tenant-secondary');
  }
}

export function resetTenantTheme() {
  applyTenantTheme('#18181B');
}

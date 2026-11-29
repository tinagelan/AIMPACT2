/**
 * Accessibility menu settings. They live in the visitor's browser (localStorage) and
 * are applied as classes on <html>, which globals.css turns into the actual changes.
 */
export type A11ySettings = {
  size: number; // text size in percent
  contrast: boolean;
  mono: boolean;
  links: boolean;
  font: boolean;
  motion: boolean; // true = animations stopped
};

export const A11Y_STORAGE_KEY = "aimpact-a11y";
export const TEXT_SIZES = [100, 115, 130, 150] as const;
export const A11Y_TOGGLES = ["contrast", "mono", "links", "font", "motion"] as const;
export const DEFAULT_A11Y: A11ySettings = { size: 100, contrast: false, mono: false, links: false, font: false, motion: false };

/**
 * Applies settings to the document. It is self-contained (no imports or closures) because
 * its source is also inlined into <head> by A11Y_BOOT_SCRIPT, so the page renders with
 * the visitor's settings before React loads, without a flash of the default look.
 */
export function applyA11ySettings(s: Partial<A11ySettings> | null) {
  const root = document.documentElement;
  const keys = ["contrast", "mono", "links", "font", "motion"] as const;
  for (const k of keys) root.classList.toggle(`a11y-${k}`, Boolean(s && s[k]));
  const size = s && typeof s.size === "number" ? s.size : 100;
  root.style.fontSize = size === 100 ? "" : `${size}%`;
}

export const A11Y_BOOT_SCRIPT = `try{(${applyA11ySettings.toString()})(JSON.parse(localStorage.getItem(${JSON.stringify(A11Y_STORAGE_KEY)})))}catch(e){}`;

export function readA11ySettings(): A11ySettings {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    return raw ? { ...DEFAULT_A11Y, ...JSON.parse(raw) } : DEFAULT_A11Y;
  } catch {
    return DEFAULT_A11Y;
  }
}

export function writeA11ySettings(s: A11ySettings) {
  try {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // Private mode or blocked storage: settings still apply for this page view.
  }
}

/** True when the visitor asked for less motion, in the OS or in our menu. */
export function prefersLessMotion(): boolean {
  return document.documentElement.classList.contains("a11y-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

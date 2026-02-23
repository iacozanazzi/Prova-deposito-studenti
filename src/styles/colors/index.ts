/**
 * Centralised color tokens for the app — import from `@/styles/colors`
 *
 * Usage examples:
 *  import { colors, getColor, cssVarsFromColors } from '@/styles/colors'
 *  <div style={{ backgroundColor: colors.brand }} />
 *
 *  // Inject CSS variables (useful for theming / Tailwind CSS variables)
 *  <div style={cssVarsFromColors('app-')}>...</div>
 */

export const colors = {
    // Brand / accents

    // Brand - blue
    blueBrand: '#005cff',
    blueBrandLight: '#3b82f6', // blue-500
    blueBrandDark: '#1e40af',  // blue-800

    // Brand - orange
    orangeBrand: "#ff6600",
    orangeBrandLight: '#f97316', // orange-500
    orangeBrandDark: '#c2410c',  // orange-700

    // Background / surfaces
    bg: '#f8fafc',           // gray-50
    surface: '#ffffff',      // white / cards
    card: '#ffffff',

    // Text / muted
    text: '#111827',         // gray-900
    subtle: '#374151',       // gray-700
    muted: '#6b7280',        // gray-500

    // Accent / gradients
    gradientStart: '#67e8f9', // cyan-300
    gradientMid: '#cffafe',   // cyan-100
    gradientEnd: '#dbeafe',   // blue-100
    accent: '#06b6d4',        // cyan-500

    // Feedback
    success: '#10b981',      // green-500
    danger: '#ef4444',       // red-500
    star: '#f59e0b',         // amber-500

    // Misc
    black: '#000000',
    white: '#ffffff'
} as const;

export type ColorToken = keyof typeof colors;

/** Return hex for a named token (Type-safe) */
export const getColor = (name: ColorToken) => colors[name];

/**
 * Build a map of CSS custom properties from the tokens.
 * Useful for inline theming or injecting into a style attribute.
 *
 * Example:
 *  <div style={cssVarsFromColors()}>...</div>
 *  // produces: { '--brand': '#f97316', ... }
 */
export const cssVarsFromColors = (prefix = ''): Record<string, string> => {
  return Object.fromEntries(
    Object.entries(colors).map(([k, v]) => [`--${prefix}${k}`, v])
  ) as Record<string, string>;
};

export default colors;

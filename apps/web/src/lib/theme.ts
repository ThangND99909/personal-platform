/** Maps the colour name stored in Strapi to a data-theme value in globals.css. */
const THEMES = {
  "Nền sáng, xanh đêm": "sang",
  "Xanh rừng, vàng mù tạt": "rung",
  "Mận chín, hồng đào": "man",
  "Xanh trời, cam san hô": "troi",
  "Xanh lam, vàng chanh": "lam",
} as const;

type ThemeLabel = keyof typeof THEMES;
type Theme = (typeof THEMES)[ThemeLabel];

export function toTheme(label: string | null | undefined): Theme {
  return THEMES[label as ThemeLabel] ?? "sang";
}

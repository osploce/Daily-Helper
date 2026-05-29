import { THEME_COLORS, THEME_FONTS } from "./gameData";

export function applyTheme(theme: { fontId: string; colorId: string }) {
  const color = THEME_COLORS.find((c) => c.id === theme.colorId) ?? THEME_COLORS[0];
  const font = THEME_FONTS.find((f) => f.id === theme.fontId) ?? THEME_FONTS[0];
  const root = document.documentElement;
  root.style.setProperty("--primary", color.primary);
  root.style.setProperty("--primary-foreground", color.foreground);
  root.style.setProperty("--ring", color.primary);
  root.style.setProperty("--sidebar-primary", color.primary);
  root.style.setProperty("--sidebar-primary-foreground", color.foreground);
  root.style.setProperty("--background", color.bg);
  root.style.setProperty("--card", color.card);
  root.style.setProperty("--app-font-sans", font.value);
  let el = document.getElementById("theme-heading-override");
  if (!el) {
    el = document.createElement("style");
    el.id = "theme-heading-override";
    document.head.appendChild(el);
  }
  el.textContent = `h1,h2,h3,h4,h5,h6{font-family:${font.value}!important;}body{font-family:${font.value}!important;}`;
}

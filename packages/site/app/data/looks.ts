import type { ToastCSSOverrides, ToastType } from "toastflow-core";

export type ToastLook = {
  id: string;
  name: string;
  /** Per-type `css` object; it is exactly what the snippet prints. */
  css: (type: ToastType) => ToastCSSOverrides;
};

// Strong type colors for solid backgrounds (white text passes AA on each).
const SOLID: Record<ToastType, string> = {
  success: "#15803d",
  error: "#dc2626",
  warning: "#c2410c",
  info: "#2563eb",
  loading: "#a16207",
  default: "#18181b",
  custom: "#18181b",
};

// Bright type colors for icons on dark surfaces.
const BRIGHT: Record<ToastType, string> = {
  success: "#4ade80",
  error: "#f87171",
  warning: "#fbbf24",
  info: "#60a5fa",
  loading: "#facc15",
  default: "#e4e4e7",
  custom: "#e4e4e7",
};

// Ready-made looks built only from the public `css` option, so whatever the
// playground shows is exactly what the copied snippet produces.
export const TOAST_LOOKS: readonly ToastLook[] = [
  {
    id: "default",
    name: "Default",
    css: () => ({}),
  },
  {
    id: "minimal",
    name: "Minimal",
    css: (type) => ({
      bg: "#ffffff",
      iconColor: SOLID[type],
      progressBarBg: SOLID[type],
      borderColor: "#d4d4d8",
      titleColor: "#09090b",
      descriptionColor: "#3f3f46",
      progressBg: "#f4f4f5",
      closeBg: "#ffffff",
      closeColor: "#3f3f46",
      closeBorderColor: "#d4d4d8",
      buttonBg: "#ffffff",
      buttonColor: "#09090b",
      buttonBorderColor: "#d4d4d8",
    }),
  },
  {
    id: "solid",
    name: "Solid",
    css: (type) => ({
      bg: SOLID[type],
      borderColor: SOLID[type],
      titleColor: "#ffffff",
      descriptionColor: "rgb(255 255 255 / 0.85)",
      iconColor: "#ffffff",
      progressBarBg: "#ffffff",
      progressBg: "rgb(255 255 255 / 0.25)",
      closeBg: SOLID[type],
      closeColor: "#ffffff",
      closeBorderColor: "rgb(255 255 255 / 0.4)",
      buttonBg: "rgb(255 255 255 / 0.15)",
      buttonColor: "#ffffff",
      buttonBorderColor: "rgb(255 255 255 / 0.35)",
    }),
  },
  {
    id: "ink",
    name: "Ink",
    css: (type) => ({
      bg: "#09090b",
      borderColor: "#27272a",
      titleColor: "#fafafa",
      descriptionColor: "#a1a1aa",
      iconColor: BRIGHT[type],
      progressBarBg: BRIGHT[type],
      progressBg: "#27272a",
      closeBg: "#18181b",
      closeColor: "#fafafa",
      closeBorderColor: "#3f3f46",
      buttonBg: "#18181b",
      buttonColor: "#fafafa",
      buttonBorderColor: "#3f3f46",
    }),
  },
  {
    id: "soft",
    name: "Soft",
    css: () => ({
      borderColor: "transparent",
      borderRadius: "16px",
      padding: "14px 16px",
      titleFontWeight: "700",
    }),
  },
  {
    id: "terminal",
    name: "Terminal",
    css: (type) => ({
      bg: "#0c0c0c",
      borderColor: "#262626",
      titleColor: "#f4f4f5",
      descriptionColor: "#a3a3a3",
      iconColor: BRIGHT[type],
      progressBarBg: BRIGHT[type],
      progressBg: "#262626",
      closeBg: "#0c0c0c",
      closeColor: "#a3a3a3",
      closeBorderColor: "#262626",
      buttonBg: "#0c0c0c",
      buttonColor: "#f4f4f5",
      buttonBorderColor: "#262626",
      fontFamily: '"JetBrains Mono", ui-monospace, monospace',
      titleFontSize: "13px",
      descriptionFontSize: "12px",
      borderRadius: "6px",
    }),
  },
];

export const DEFAULT_LOOK_ID = "default";

export function findLook(id: string): ToastLook {
  return (
    TOAST_LOOKS.find((look) => look.id === id) ?? (TOAST_LOOKS[0] as ToastLook)
  );
}

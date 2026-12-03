import type { ToastCSSOverrides } from "toastflow-core";

export type CssFieldKey = keyof ToastCSSOverrides;

export type CssField = {
  key: CssFieldKey;
  label: string;
  input: "color" | "text" | "length";
  /** CSS custom property the key writes, shown as a hint. */
  cssVar?: string;
  placeholder?: string;
};

export type CssGroup = {
  id: string;
  title: string;
  fields: readonly CssField[];
};

function color(key: CssFieldKey, label: string, cssVar?: string): CssField {
  return { key, label, input: "color", cssVar };
}

// Numbers are pixels (unitless for weights and line heights).
function length(
  key: CssFieldKey,
  label: string,
  cssVar: string,
  placeholder: string,
): CssField {
  return { key, label, input: "length", cssVar, placeholder };
}

function text(
  key: CssFieldKey,
  label: string,
  cssVar: string,
  placeholder: string,
): CssField {
  return { key, label, input: "text", cssVar, placeholder };
}

// Every key of the public `css` option, grouped by the part it styles.
export const CSS_GROUPS: readonly CssGroup[] = [
  {
    id: "card",
    title: "Card",
    fields: [
      color("accentColor", "Accent"),
      color("bg", "Background", "--tf-toast-bg"),
      text("bgImage", "Gradient", "--tf-toast-bg-image", "linear-gradient(…)"),
      color("color", "Text", "--tf-toast-color"),
      color("borderColor", "Border", "--tf-toast-border-color"),
      length("borderWidth", "Border width", "--tf-toast-border-width", "1"),
      length("borderRadius", "Radius", "--tf-toast-border-radius", "12"),
      length("padding", "Padding", "--tf-toast-padding", "16"),
      length("gap", "Inner gap", "--tf-toast-gap", "10"),
      text("fontFamily", "Font", "--tf-toast-font-family", "inherit"),
    ],
  },
  {
    id: "title",
    title: "Title",
    fields: [
      color("titleColor", "Color", "--tf-toast-title-color"),
      length("titleFontSize", "Size", "--tf-toast-title-font-size", "14"),
      length(
        "titleFontWeight",
        "Weight",
        "--tf-toast-title-font-weight",
        "600",
      ),
      length(
        "titleLineHeight",
        "Line height",
        "--tf-toast-title-line-height",
        "1.25",
      ),
    ],
  },
  {
    id: "description",
    title: "Description",
    fields: [
      color("descriptionColor", "Color", "--tf-toast-description-color"),
      length(
        "descriptionFontSize",
        "Size",
        "--tf-toast-description-font-size",
        "13",
      ),
      length(
        "descriptionLineHeight",
        "Line height",
        "--tf-toast-description-line-height",
        "1.4",
      ),
    ],
  },
  {
    id: "icon",
    title: "Icon",
    fields: [
      color("iconColor", "Color", "--tf-toast-icon-color"),
      length("iconSize", "Size", "--tf-toast-icon-size", "24"),
    ],
  },
  {
    id: "progress",
    title: "Progress bar",
    fields: [
      color("progressBarBg", "Bar", "--tf-toast-progress-bar-bg"),
      color("progressBg", "Track", "--tf-toast-progress-bg"),
      length("progressHeight", "Height", "--tf-toast-progress-height", "4"),
    ],
  },
  {
    id: "close",
    title: "Close button",
    fields: [
      color("closeBg", "Background", "--tf-toast-close-bg"),
      color("closeColor", "Icon", "--tf-toast-close-color"),
      color("closeBorderColor", "Border", "--tf-toast-close-border-color"),
      length("closeSize", "Size", "--tf-toast-close-size", "18"),
      length("closeIconSize", "Icon size", "--tf-toast-close-icon-size", "12"),
    ],
  },
  {
    id: "buttons",
    title: "Action buttons",
    fields: [
      color("buttonBg", "Background", "--tf-toast-button-bg"),
      color("buttonColor", "Text", "--tf-toast-button-color"),
      color("buttonBorderColor", "Border", "--tf-toast-button-border-color"),
    ],
  },
  {
    id: "timestamp",
    title: "Timestamp",
    fields: [
      color("createdAtColor", "Text", "--tf-toast-created-at-color"),
      color("createdAtBg", "Background", "--tf-toast-created-at-bg"),
      color(
        "createdAtBorderColor",
        "Border",
        "--tf-toast-created-at-border-color",
      ),
    ],
  },
];

export const CSS_FIELD_KEYS: ReadonlySet<string> = new Set(
  CSS_GROUPS.flatMap((group) => group.fields.map((field) => field.key)),
);

const MAX_CSS_VALUE_LENGTH = 120;

/**
 * Shared links may carry css values. They end up as inline custom
 * properties, so anything that could load a resource is dropped.
 */
export function isSafeCssValue(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_CSS_VALUE_LENGTH &&
    !/url\(|image-set\(|@import|expression\(|[<>{};]/i.test(value)
  );
}

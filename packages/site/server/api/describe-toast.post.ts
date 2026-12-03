import { generateText, jsonSchema } from "ai";
import { TOAST_LOOKS } from "../../app/data/looks";
import { CSS_FIELD_KEYS } from "../../app/data/css-fields";

// "Describe your toast": turns a sentence into playground settings through
// the same AI Gateway model as the docs assistant. The client validates the
// result again exactly like a shared link, so nothing here is trusted.

const MAX_PROMPT_LENGTH = 400;

const POSITIONS = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const cssProperties = Object.fromEntries(
  [...CSS_FIELD_KEYS].map((key) => [key, { type: "string" as const }]),
);

type Settings = Record<string, unknown>;

const properties: Record<string, Record<string, unknown>> = {
  type: {
    type: "string",
    enum: [
      "success",
      "error",
      "warning",
      "info",
      "loading",
      "default",
      "custom",
    ],
  },
  look: { type: "string", enum: TOAST_LOOKS.map((look) => look.id) },
  position: { type: "string", enum: POSITIONS },
  title: { type: "string" },
  description: { type: "string" },
  duration: {
    type: "number",
    description: "Milliseconds; 0 keeps the toast until dismissed.",
  },
  width: {
    type: "string",
    description: "CSS length. Only when the description mentions a size.",
  },
  offset: { type: "string" },
  alignment: { type: "string", enum: ["left", "right"] },
  progressBar: { type: "boolean" },
  progressAlignment: {
    type: "string",
    enum: ["right-to-left", "left-to-right"],
  },
  pauseOnHover: { type: "boolean" },
  closeButton: { type: "boolean" },
  closeOnClick: { type: "boolean" },
  showIcon: { type: "boolean" },
  icon: {
    type: "string",
    description: "One emoji or symbol that replaces the type icon",
  },
  showCreatedAt: { type: "boolean" },
  swipeToDismiss: { type: "boolean" },
  swipeDirection: {
    type: "array",
    items: { type: "string", enum: ["left", "right", "up", "down"] },
  },
  maxVisible: { type: "number" },
  queue: { type: "boolean" },
  preventDuplicates: { type: "boolean" },
  enableButtons: { type: "boolean" },
  buttons: {
    type: "array",
    items: {
      type: "object",
      additionalProperties: false,
      properties: {
        value: { type: "string", description: "Button label" },
        dismissOnClick: { type: "boolean" },
      },
      required: ["value"],
    },
  },
  buttonsLayout: { type: "string", enum: ["row", "column"] },
  css: {
    type: "object",
    additionalProperties: false,
    description:
      "Visual overrides. Colors as hex. Lengths as CSS lengths. Only set what the description asks for.",
    properties: cssProperties,
  },
  flow: {
    type: "object",
    additionalProperties: false,
    description: "How the toast plays out. Leave out for a single toast.",
    properties: {
      kind: {
        type: "string",
        enum: ["single", "loading", "update", "burst", "progress"],
      },
      loadingTitle: { type: "string" },
      loadingDescription: { type: "string" },
      resultType: {
        type: "string",
        enum: ["success", "error", "info", "warning", "default"],
      },
      resultTitle: { type: "string" },
      resultDescription: { type: "string" },
      afterMs: { type: "number", description: "update: delay, 1000-6000" },
      steps: {
        type: "number",
        description: "progress: how many items the work has, 2-10",
      },
      titles: {
        type: "array",
        items: { type: "string" },
        description: "burst: 2-5 titles shown one after another",
      },
    },
    required: ["kind"],
  },
};

const schema = jsonSchema<Settings>({
  type: "object",
  additionalProperties: false,
  properties,
} as Parameters<typeof jsonSchema>[0]);

const SYSTEM = `You design one toast notification for the Toastflow playground from a short description. Think like a senior product designer: restrained, harmonious, readable. A toast is a small UI element, not a poster.

Content and behavior:
- Status words choose "type" (success, error, warning, info, loading). Neutral messages use "default". Themed, festive or branded messages that are not about a status (greetings, promotions, achievements, announcements) use "custom" and are styled entirely through "css".
- Icons: themed, festive, playful or branded toasts get a fitting emoji as "icon" (it replaces the status icon) instead of an emoji in the title. Use "showIcon": false only for minimal or luxury styles where no icon looks better. Real statuses (errors, warnings, confirmations) keep their icon unless the theme clearly calls for another one.
- Place words choose "position" ("bottom" alone = bottom-center, "top" alone = top-center).
- Named actions ("with a Retry button", "Undo") → enableButtons true and one "buttons" entry each, dismissOnClick true.
- "stays", "until closed", "persistent" → duration 0. Seconds → milliseconds.
- Always write a short, natural "title" (max ~5 words) and "description" (one sentence) in the language of the description. Do not put emoji in the title; use "icon" for that.
- "flow": waiting (upload, payment, saving, processing) → "loading" with loadingTitle and a result; something changing over time (offline then online) → "update"; many items (inbox, several) → "burst" with 2-5 short titles; counted work with a visible percentage (uploading N files, importing rows, syncing items) → "progress" with "steps" and, only if a result message fits, resultTitle. Otherwise leave it out.

Visual design:
- Custom type toasts have no colors of their own, so always give them a full css palette.
- Plain style words can use a "look": dark/black → "ink"; white/clean → "minimal"; bold/filled → "solid"; rounded/soft → "soft"; code/monospace → "terminal".
- Themes, moods, brands, seasons or color words → a palette in "css". Build it from ONE hue family plus neutrals, like Tailwind color scales:
  light toast: bg hue-50, borderColor hue-200, titleColor hue-900, descriptionColor hue-700, iconColor and progressBarBg hue-500/600, progressBg hue-100, closeBg = bg, closeColor hue-700, closeBorderColor hue-200.
  dark toast: bg near-black tinted with the hue (hue-950), borderColor hue-800, titleColor hue-50, descriptionColor hue-200, iconColor and progressBarBg hue-400, progressBg hue-900, closeBg = bg, closeColor hue-200, closeBorderColor hue-800.
  A second accent hue only for the icon or progress bar, never for text.
- Prefer subtle tinted toasts. Saturated full backgrounds only when the description asks for bold or loud.
- Never set fontFamily unless the description asks for a font or typeface style.
- borderWidth 1px (2px only for retro or brutalist styles). borderRadius 8px-16px unless the style clearly needs sharp or pill shapes.
- "bgImage" (a subtle linear-gradient between two close shades of the same hue) only when it really adds to the theme; keep "bg" the solid base color.
- Text must stay readable: at least 4.5:1 contrast for title and description against bg.
- Width 300px-400px; change it only if the content or style suggests it.
- Leave out everything the description and its theme do not need. Fewer, deliberate choices beat many.

Example: "Dark error with Retry" →
{"type":"error","look":"ink","title":"Something went wrong","description":"Please try again.","enableButtons":true,"buttons":[{"value":"Retry","dismissOnClick":true}],"duration":0}

Example: "spring sale, bottom center" →
{"type":"custom","icon":"🌷","position":"bottom-center","title":"Spring sale is on","description":"Up to 30% off everything until Sunday.","css":{"bg":"#fdf2f8","borderColor":"#fbcfe8","titleColor":"#831843","descriptionColor":"#9d174d","iconColor":"#ec4899","progressBarBg":"#ec4899","progressBg":"#fce7f3","closeBg":"#fdf2f8","closeColor":"#9d174d","closeBorderColor":"#fbcfe8","borderRadius":"14px"}}`;

const COLOR_IN_TEXT = /#[0-9a-f]{3,8}\b|(?:rgb|hsl|oklch)a?\([^)]*\)/i;

function isSeeThrough(value: unknown): boolean {
  if (typeof value !== "string" || !value.trim()) {
    return true;
  }
  const v = value.trim().toLowerCase();
  return (
    v === "transparent" ||
    v === "none" ||
    /^#(?:[0-9a-f]{3}0|[0-9a-f]{6}00)$/.test(v) ||
    /,\s*0(?:\.0+)?\s*\)$|\/\s*0(?:\.0+)?\s*\)$/.test(v)
  );
}

// The close button sits half outside the toast, so it needs a solid color.
// With a gradient the model sometimes leaves "bg" (and with it "closeBg")
// transparent; fall back to the gradient's first color.
function fillSolidBackgrounds(css: Record<string, unknown>): void {
  if (isSeeThrough(css.bg) && typeof css.bgImage === "string") {
    const first = COLOR_IN_TEXT.exec(css.bgImage)?.[0];
    if (first) {
      css.bg = first;
    }
  }
  if (isSeeThrough(css.closeBg) && !isSeeThrough(css.bg)) {
    css.closeBg = css.bg;
  }
}

function parseSettings(text: string): Settings {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) {
    return {};
  }
  const parsed: unknown = JSON.parse(text.slice(start, end + 1));
  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? (parsed as Settings)
    : {};
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{ prompt?: unknown; previous?: unknown }>(event);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_PROMPT_LENGTH) {
    throw createError({
      statusCode: 400,
      statusMessage: "Describe the toast in up to 400 characters.",
    });
  }

  // The last result, so repeated requests come out different.
  const previous =
    body?.previous && typeof body.previous === "object"
      ? JSON.stringify(body.previous).slice(0, 3000)
      : "";

  const config = useRuntimeConfig();
  const model = (config.assistant as { model?: string } | undefined)?.model;
  if (!model) {
    throw createError({
      statusCode: 503,
      statusMessage: "AI is not configured.",
    });
  }

  try {
    // Plain JSON text: with this large, mostly optional schema the model's
    // structured mode returned only one or two fields.
    const result = await generateText({
      model,
      system: `${SYSTEM}

Allowed keys and values (JSON Schema):
${JSON.stringify(schema.jsonSchema)}

Reply with the JSON object only.`,
      prompt: previous
        ? `${prompt}

The user already saw this result for an earlier request:
${previous}
Make this one clearly different while still matching the request: another palette and look, and change at least two of position, width, radius, gradient, buttons or flow.`
        : prompt,
      // Gemini 3 counts its reasoning against this limit; a cut-off answer
      // is invalid JSON, so leave headroom and keep reasoning short.
      maxOutputTokens: 4000,
      temperature: 0.8,
      providerOptions: {
        google: { thinkingConfig: { thinkingLevel: "low" } },
      },
    });
    if (result.finishReason !== "stop") {
      throw new Error(`Unfinished answer: ${result.finishReason}`);
    }
    const settings = parseSettings(result.text);
    // Fonts only on request: a random web font the page has not loaded just
    // falls back and looks broken.
    const css = settings.css as Record<string, unknown> | undefined;
    if (
      css &&
      !/font|typeface|serif|mono|code|terminal|retro|pixel/i.test(prompt)
    ) {
      delete css.fontFamily;
    }
    if (css) {
      fillSolidBackgrounds(css);
    }
    if (!Object.keys(settings).length) {
      throw new Error("Empty answer");
    }
    return { settings };
  } catch (error) {
    if (import.meta.dev) {
      console.error("[describe-toast]", error);
    }
    throw createError({
      statusCode: 502,
      statusMessage: "Could not generate settings.",
    });
  }
});

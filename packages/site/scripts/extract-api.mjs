// Reads the public types (JSDoc included) and writes the data the docs
// render, so field names, types, descriptions and defaults come from the
// source. Run with `--check` to fail when the committed file is stale.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const OUTPUT = resolve(root, "packages/site/app/data/api.generated.json");

const SOURCES = {
  "packages/core/src/types.ts": [
    "ToastAnimation",
    "ToastButtonBase",
    "ToastButtonHtml",
    "ToastButtonText",
    "ToastButtonsConfig",
    "ToastConfig",
    "ToastContext",
    "ToastCSSOverrides",
    "ToastEvent",
    "ToastInstance",
    "ToastLoadingConfig",
    "ToastOptions",
    "ToastState",
    "ToastStore",
    "ToastStoreOptions",
  ],
  "packages/vue/src/toast-ui.ts": ["ToastUI"],
  "packages/nuxt/src/module.ts": ["NuxtToastflowOptions"],
};

// "(Default: calc(var(--x) / 2))" → { text, default }; parens may nest.
function splitDefault(text) {
  const start = text.lastIndexOf("(Default:");
  if (start === -1) {
    return { text, default: null };
  }
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "(") {
      depth++;
    } else if (text[i] === ")" && --depth === 0) {
      const value = text.slice(start + "(Default:".length, i).trim();
      const rest = (text.slice(0, start) + text.slice(i + 1)).trim();
      return {
        text: rest,
        default: value === "undefined" || value === "null" ? null : value,
      };
    }
  }
  return { text, default: null };
}

function docOf(node) {
  const docs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc);
  const raw = docs
    .map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? "")
    .join("\n")
    .trim();
  const tagDefault = ts
    .getJSDocTags(node)
    .find((tag) => tag.tagName.text === "default");
  const parts = splitDefault(raw.replace(/\s*\n\s*/g, " "));
  return {
    doc: parts.text,
    default:
      parts.default ??
      (tagDefault
        ? (ts.getTextOfJSDocComment(tagDefault.comment) ?? null)
        : null),
  };
}

function typeText(node, sourceFile) {
  return node ? node.getText(sourceFile).replace(/\s+/g, " ") : "unknown";
}

function memberOf(member, sourceFile) {
  const name = member.name?.getText(sourceFile);
  if (!name) {
    return null;
  }
  const { doc, default: def } = docOf(member);
  if (ts.isMethodSignature(member)) {
    const params = member.parameters
      .map((p) => p.getText(sourceFile).replace(/\s+/g, " "))
      .join(", ");
    const generics = member.typeParameters
      ? `<${member.typeParameters.map((t) => t.getText(sourceFile)).join(", ")}>`
      : "";
    return {
      name,
      kind: "method",
      type: `${generics}(${params}) => ${typeText(member.type, sourceFile)}`,
      optional: Boolean(member.questionToken),
      doc,
      default: def,
    };
  }
  return {
    name,
    kind: "property",
    type: typeText(member.type, sourceFile),
    optional: Boolean(member.questionToken),
    doc,
    default: def,
  };
}

function extract() {
  const result = {};
  for (const [file, names] of Object.entries(SOURCES)) {
    const path = resolve(root, file);
    const sourceFile = ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    for (const statement of sourceFile.statements) {
      if (
        !ts.isInterfaceDeclaration(statement) ||
        !names.includes(statement.name.text)
      ) {
        continue;
      }
      const members = [];
      for (const member of statement.members) {
        const entry = memberOf(member, sourceFile);
        if (!entry) {
          continue;
        }
        // Overloads: keep one entry, list every signature.
        const existing = members.find((m) => m.name === entry.name);
        if (existing) {
          existing.type += ` | ${entry.type}`;
          existing.doc ||= entry.doc;
        } else {
          members.push(entry);
        }
      }
      result[statement.name.text] = {
        source: file,
        extends: (statement.heritageClauses ?? []).flatMap((clause) =>
          clause.types.map((t) => t.getText(sourceFile)),
        ),
        ...docOf(statement),
        members,
      };
    }
    const missing = names.filter((name) => !result[name]);
    if (missing.length) {
      throw new Error(`Not found in ${file}: ${missing.join(", ")}`);
    }
  }
  return `${JSON.stringify(result, null, 2)}\n`;
}

// JSDoc defaults of ToastConfig must match what the store really uses.
// Needs the built core package. Prose defaults ("the icon of the toast
// type") and object/function defaults are skipped.
async function checkConfigDefaults(api) {
  const { createToastStore } = await import(
    pathToFileURL(resolve(root, "packages/core/dist/index.mjs")).href
  );
  const config = createToastStore().getConfig();
  const wrong = [];
  for (const member of api.ToastConfig.members) {
    if (member.default === null) {
      continue;
    }
    let documented;
    try {
      documented = JSON.parse(member.default);
    } catch {
      continue;
    }
    if (JSON.stringify(documented) !== JSON.stringify(config[member.name])) {
      wrong.push(
        `${member.name}: JSDoc says ${member.default}, store uses ${JSON.stringify(config[member.name])}`,
      );
    }
  }
  return wrong;
}

// The playground style fields must cover every `css` key with the variable
// its JSDoc names.
function checkPlaygroundCss(api) {
  const text = readFileSync(
    resolve(root, "packages/site/app/data/css-fields.ts"),
    "utf8",
  );
  const fields = new Map();
  for (const [, key, cssVar] of text.matchAll(
    /\(\s*"(\w+)",\s*"[^"]*"(?:,\s*"(--tf-[\w-]+)")?/g,
  )) {
    fields.set(key, cssVar ?? null);
  }
  const wrong = [];
  for (const member of api.ToastCSSOverrides.members) {
    if (!fields.has(member.name)) {
      wrong.push(`css-fields.ts: missing css key "${member.name}"`);
      continue;
    }
    const documented = /`(--tf-[\w-]+)`/.exec(member.doc)?.[1] ?? null;
    if (documented && fields.get(member.name) !== documented) {
      wrong.push(
        `css-fields.ts: "${member.name}" uses ${fields.get(member.name)}, types.ts says ${documented}`,
      );
    }
  }
  return wrong;
}

// Every ::docs-type-fields in the docs must name known types and fields.
function checkDocsReferences(api) {
  const dir = resolve(root, "packages/site/content/docs");
  const files = readdirSync(dir, { recursive: true }).filter((file) =>
    String(file).endsWith(".md"),
  );
  const wrong = [];
  for (const file of files) {
    const text = readFileSync(resolve(dir, String(file)), "utf8");
    for (const [tag] of text.matchAll(/::docs-type-fields\{[^}]*\}/g)) {
      const attr = (name) =>
        new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1]?.split(",") ?? [];
      const types = attr("type");
      const unknown = types.filter((type) => !api[type]);
      if (!types.length || unknown.length) {
        wrong.push(`${file}: unknown type in ${tag}`);
        continue;
      }
      const names = new Set(
        types.flatMap((type) => api[type].members.map((m) => m.name)),
      );
      for (const name of [...attr("fields"), ...attr("exclude")]) {
        if (!names.has(name)) {
          wrong.push(`${file}: ${types.join(",")} has no field "${name}"`);
        }
      }
    }
  }
  return wrong;
}

const next = extract();
if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(OUTPUT, "utf8");
  } catch {}
  if (current !== next) {
    console.error(
      "api.generated.json is out of date. Run: pnpm --filter toastflow-site api",
    );
    process.exit(1);
  }
  const api = JSON.parse(next);
  const wrong = [
    ...(await checkConfigDefaults(api)),
    ...checkDocsReferences(api),
    ...checkPlaygroundCss(api),
  ];
  if (wrong.length) {
    console.error(`API docs problems:\n  ${wrong.join("\n  ")}`);
    process.exit(1);
  }
} else {
  writeFileSync(OUTPUT, next);
}

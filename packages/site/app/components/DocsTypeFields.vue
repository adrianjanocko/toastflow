<script setup lang="ts">
import api from "~/data/api.generated.json";

// Field list straight from the JSDoc of one or more interfaces (see
// scripts/extract-api.mjs); `type="A,B"` merges them, first one wins.
// `fields` picks fields in that order, `exclude` drops fields and
// `hide-defaults` hides the Default line.
const props = defineProps<{
  type: string;
  fields?: string;
  exclude?: string;
  hideDefaults?: boolean;
}>();

type ApiMember = {
  name: string;
  kind: "property" | "method";
  type: string;
  optional: boolean;
  doc: string;
  default: string | null;
};

const API = api as Record<string, { members: ApiMember[] }>;

const entry = computed(() => {
  const types = list(props.type);
  if (types.some((name) => !API[name])) {
    return undefined;
  }
  const members: ApiMember[] = [];
  for (const name of types) {
    for (const member of API[name]!.members) {
      if (!members.some((m) => m.name === member.name)) {
        members.push(member);
      }
    }
  }
  return { members };
});

function list(value?: string) {
  return (value ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

const members = computed(() => {
  const all = entry.value?.members ?? [];
  const only = list(props.fields);
  const exclude = new Set(list(props.exclude));
  const picked = only.length
    ? only.map((name) => all.find((member) => member.name === name))
    : all;
  return picked.filter(
    (member): member is ApiMember => !!member && !exclude.has(member.name),
  );
});

const showDefaults = computed(() => !props.hideDefaults);

type Part =
  | { kind: "text" | "code"; text: string }
  | { kind: "link"; text: string; to: string };

const SITE = "https://www.toastflow.top";

// JSDoc text → `code` spans and [links](…); links to the site stay internal.
function parts(text: string): Part[] {
  return text
    .split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part): Part => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return { kind: "code", text: part.slice(1, -1) };
      }
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (link) {
        return {
          kind: "link",
          text: link[1]!,
          to: link[2]!.startsWith(SITE)
            ? link[2]!.slice(SITE.length)
            : link[2]!,
        };
      }
      return { kind: "text", text: part };
    });
}

// Values ("16px", 5000, true, calc(…)) render as code; prose ("the icon of
// the toast type") as text.
function isCodeValue(value: string) {
  return /^(["'[{\d-]|true$|false$|Infinity$)|\(/.test(value);
}

if (import.meta.dev) {
  watchEffect(() => {
    if (!entry.value) {
      console.warn(`[DocsTypeFields] Unknown type "${props.type}"`);
      return;
    }
    const names = new Set(entry.value.members.map((member) => member.name));
    for (const name of [...list(props.fields), ...list(props.exclude)]) {
      if (!names.has(name)) {
        console.warn(`[DocsTypeFields] ${props.type} has no field "${name}"`);
      }
    }
  });
}
</script>

<template>
  <ProseFieldGroup>
    <ProseField
      v-for="member in members"
      :key="member.name"
      :name="member.name"
      :type="member.type"
    >
      <template v-for="(part, index) in parts(member.doc)" :key="index">
        <ProseCode v-if="part.kind === 'code'">{{ part.text }}</ProseCode>
        <ProseA v-else-if="part.kind === 'link'" :href="part.to">{{
          part.text
        }}</ProseA>
        <template v-else>{{ part.text }}</template>
      </template>
      <template v-if="showDefaults && member.default"
        >{{ member.doc ? " " : "" }}Default:
        <ProseCode v-if="isCodeValue(member.default)">{{
          member.default
        }}</ProseCode><template v-else>{{ member.default }}</template
        >.</template
      >
    </ProseField>
  </ProseFieldGroup>
</template>

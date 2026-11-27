<script setup lang="ts">
// Emits FAQPage JSON-LD for the current docs page, built from its own
// content: every `##` heading is a question, the paragraphs up to the next
// heading are the answer. The page text stays the single source of truth.
type MinimarkNode =
  string | [string, Record<string, unknown>, ...MinimarkNode[]];

interface FaqEntry {
  question: string;
  answer: string;
}

const route = useRoute();

const { data: page } = await useAsyncData(`faq-schema:${route.path}`, () =>
  queryCollection("docs").path(route.path).first(),
);

function textOf(node: MinimarkNode): string {
  if (typeof node === "string") {
    return node;
  }
  const [, , ...children] = node;
  return children.map(textOf).join("");
}

function collectEntries(nodes: MinimarkNode[]): FaqEntry[] {
  const entries: FaqEntry[] = [];
  let current: FaqEntry | null = null;

  for (const node of nodes) {
    if (typeof node === "string") {
      continue;
    }
    const tag = node[0];
    if (tag === "h2") {
      current = { question: textOf(node).trim(), answer: "" };
      entries.push(current);
    } else if (tag === "p" && current) {
      const text = textOf(node).replace(/\s+/g, " ").trim();
      current.answer = current.answer ? `${current.answer} ${text}` : text;
    }
  }

  return entries.filter((entry) => entry.question && entry.answer);
}

const entries = computed<FaqEntry[]>(function () {
  const body = page.value?.body as { value?: MinimarkNode[] } | undefined;
  return body?.value ? collectEntries(body.value) : [];
});

useHead(function () {
  if (!entries.value.length) {
    return {};
  }
  return {
    script: [
      {
        key: "faq-schema",
        type: "application/ld+json",
        innerHTML: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: entries.value.map((entry) => ({
            "@type": "Question",
            name: entry.question,
            acceptedAnswer: { "@type": "Answer", text: entry.answer },
          })),
        }),
      },
    ],
  };
});
</script>

<template>
  <span hidden />
</template>

<script setup lang="ts">
import { computed } from "vue";
import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import bash from "highlight.js/lib/languages/bash";
import xml from "highlight.js/lib/languages/xml";

hljs.registerLanguage("ts", typescript);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("html", xml);

const props = withDefaults(
  defineProps<{
    code: string;
    lang?: "ts" | "bash" | "html";
  }>(),
  { lang: "ts" },
);

// Highlighted the same way on server and client, so the code is in the HTML.
const html = computed(
  () => hljs.highlight(props.code, { language: props.lang }).value,
);
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- highlight.js escapes input -->
  <pre class="ui-code"><code class="hljs" v-html="html" /></pre>
</template>

<style>
.ui-code {
  margin: 0;
  overflow: auto;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.65;
  tab-size: 2;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: #e4e4e7;
}

.ui-code .hljs {
  display: block;
  background: none;
  padding: 0;
}

.ui-code .hljs-keyword,
.ui-code .hljs-built_in {
  color: #93c5fd;
}

.ui-code .hljs-string {
  color: #6ee7b7;
}

.ui-code .hljs-number,
.ui-code .hljs-literal {
  color: #fcd34d;
}

.ui-code .hljs-title,
.ui-code .hljs-title.function_ {
  color: #f9a8d4;
}

.ui-code .hljs-comment {
  color: #71717a;
}

.ui-code .hljs-attr,
.ui-code .hljs-property {
  color: #e4e4e7;
}

.ui-code .hljs-tag,
.ui-code .hljs-name {
  color: #93c5fd;
}
</style>

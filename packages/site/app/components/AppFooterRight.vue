<script setup lang="ts">
// Same icon set as the header (Tabler) instead of Docus' Simple Icons.
const appConfig = useAppConfig();
const { forced: forcedColorMode } = useDocusColorMode();

const githubUrl = appConfig.github ? appConfig.github.url : "";

const links = computed(() => [
  {
    icon: "i-tabler-brand-linkedin",
    to: "https://www.linkedin.com/in/adrianjanocko",
    "aria-label": "Adrián Janočko on LinkedIn",
  },
  ...(githubUrl
    ? [
        {
          icon: "i-tabler-brand-github",
          to: githubUrl,
          "aria-label": "GitHub repository",
        },
      ]
    : []),
]);
</script>

<template>
  <UButton
    v-for="link in links"
    :key="link.to"
    size="sm"
    color="neutral"
    variant="ghost"
    target="_blank"
    v-bind="link"
  />
  <UColorModeButton v-if="!forcedColorMode" />
</template>

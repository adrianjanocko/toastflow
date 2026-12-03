<script setup lang="ts">
const appConfig = useAppConfig();
const { forced: forcedColorMode } = useDocusColorMode();
const { isEnabled: isAssistantEnabled } = useAssistant();
const { isEnabled, locales } = useDocusI18n();
const { subNavigationMode } = useSubNavigation();
const colorMode = useColorMode();

const links = computed(() =>
  appConfig.github && appConfig.github.url
    ? [
        {
          icon: "i-tabler-brand-github",
          to: appConfig.github.url,
          target: "_blank",
          "aria-label": "GitHub",
        },
      ]
    : [],
);

const isDark = computed(() => colorMode.value === "dark");

function toggleColorMode() {
  colorMode.preference = isDark.value ? "light" : "dark";
}
</script>

<template>
  <UHeader
    :ui="{
      center: 'flex-1',
      container: 'max-w-[1600px] lg:max-w-[min(1600px,92%)]',
    }"
    :class="{ 'flex flex-col': subNavigationMode === 'header' }"
  >
    <AppHeaderCenter />

    <template #left>
      <AppHeaderLeft />
    </template>

    <template #right>
      <AppHeaderCTA />

      <template v-if="isAssistantEnabled">
        <AskAiButton />
      </template>

      <template v-if="isEnabled && locales.length > 1">
        <ClientOnly>
          <LanguageSelect />

          <template #fallback>
            <div
              class="h-8 w-8 animate-pulse rounded-md bg-neutral-200 dark:bg-neutral-800"
            />
          </template>
        </ClientOnly>

        <USeparator orientation="vertical" class="h-8" />
      </template>

      <UContentSearchButton class="lg:hidden" />

      <!-- Both icons are rendered and CSS shows the right one, so the button
           is there (and matches) before hydration. -->
      <UButton
        v-if="!forcedColorMode"
        color="neutral"
        variant="ghost"
        aria-label="Toggle color mode"
        @click="toggleColorMode"
      >
        <template #leading>
          <UIcon name="i-tabler-moon" class="size-5 dark:hidden" />
          <UIcon name="i-tabler-sun" class="hidden size-5 dark:block" />
        </template>
      </UButton>

      <template v-if="links?.length">
        <UButton
          v-for="(link, index) of links"
          :key="index"
          v-bind="{ color: 'neutral', variant: 'ghost', ...link }"
        />
      </template>
    </template>

    <template #toggle="{ open, toggle }">
      <IconMenuToggle :open="open" class="lg:hidden" @click="toggle" />
    </template>

    <template #body>
      <AppHeaderBody />
    </template>

    <template v-if="subNavigationMode === 'header'" #bottom>
      <AppHeaderBottom />
    </template>
  </UHeader>
</template>

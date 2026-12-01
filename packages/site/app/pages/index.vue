<script setup lang="ts">
import { onMounted, ref } from "vue";
import { toast } from "vue-toastflow";
import type { Holiday, Season } from "~/utils/season";

definePageMeta({
  layout: false,
});

// Server-rendered so the studio shows instantly; hydration (the heavy JS) is
// deferred until the browser is idle to keep TBT/INP low.
// Compiler macro: the loader must be an inline arrow with a static import().
const Studio = defineLazyHydrationComponent(
  "idle",
  () => import("@/views/Studio.vue"),
);

type Faq = { question: string; answer: string };

const runtimeConfig = useRuntimeConfig();
const libVersion = String(runtimeConfig.public.toastflowVersion ?? "0.0.0");

const siteUrl = "https://www.toastflow.top/";
const siteTitle = "Toast Notifications for Vue and Nuxt | Toastflow";
const siteDescription =
  "Toastflow is an accessible, typed toast notification library for Vue 3 and Nuxt with queues, loading toasts, action buttons, CSS theming and a headless core.";
const siteImage = "https://www.toastflow.top/banner.png";

const INSTALL = {
  vue: {
    setup: `// main.ts
import { createApp } from 'vue';
import { createToastflow } from 'vue-toastflow';
import App from './App.vue';

createApp(App).use(createToastflow()).mount('#app');

// App.vue: render <ToastContainer /> once, then anywhere:
import { toast } from 'vue-toastflow';

toast.success({ title: 'Saved' });`,
  },
  nuxt: {
    setup: `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-toastflow'],
});

// Any component, composable or plugin (auto-imported):
toast.success({ title: 'Saved' });`,
  },
} as const;

const vueSetup = INSTALL.vue.setup;
const nuxtSetup = INSTALL.nuxt.setup;

const FEATURES = [
  {
    icon: "i-tabler-accessible",
    title: "Accessible by default",
    text: "Live regions, labelled controls, focus handoff on dismiss, pause on hover and reduced-motion support.",
  },
  {
    icon: "i-tabler-feather",
    title: "Small and dependency-free",
    text: "The core is about 4 kB gzipped with zero runtime dependencies, about 22 kB with the Vue renderer. SSR-safe in Vue and Nuxt.",
  },
  {
    icon: "i-tabler-palette",
    title: "Styled your way",
    text: "CSS variables, per-toast css objects, theme classes, or a headless slot that renders your own markup.",
  },
  {
    icon: "i-tabler-stack-2",
    title: "Queues, timers, actions",
    text: "Per-position limits and queues, pause and resume, loading promises, action buttons and lifecycle hooks.",
  },
] as const;

const FAQS: readonly Faq[] = [
  {
    question: "Is Toastflow accessible?",
    answer:
      "Yes. Toasts use alert or status live regions, ARIA labels, pause on hover, and respect prefers-reduced-motion.",
  },
  {
    question: "Does Toastflow support SSR?",
    answer:
      "Yes. The core store is isomorphic, the Vue renderer defers DOM access until mounted, and the Nuxt module works with SSR out of the box.",
  },
  {
    question: "Can I use Toastflow outside Vue components?",
    answer:
      "Yes. Install the plugin once, then call toast from stores or services. In Nuxt, toast and useToast() are auto-imported. Non-Vue apps can use the headless toastflow-core store.",
  },
  {
    question: "How do I style Toastflow to match my brand?",
    answer:
      "Override CSS variables, pass a theme class or a css object per toast, or use the headless slot to render a fully custom card with the same store.",
  },
  {
    question: "How do I react to toast events?",
    answer:
      "Use lifecycle hooks such as onMount and onClose, subscribe to state with toast.subscribe, or listen to duplicate, update and timer events with toast.subscribeEvents.",
  },
];

useSeoMeta({
  title: siteTitle,
  description: siteDescription,
  robots: "index,follow",
  author: "Adrián Janočko",
  ogType: "website",
  ogLocale: "en_US",
  ogUrl: siteUrl,
  ogSiteName: "Toastflow",
  ogTitle: siteTitle,
  ogDescription: siteDescription,
  ogImage: siteImage,
  ogImageWidth: 2400,
  ogImageHeight: 1254,
  twitterCard: "summary_large_image",
  twitterTitle: siteTitle,
  twitterDescription: siteDescription,
  twitterImage: siteImage,
  themeColor: "#000000",
});

useHead({
  title: siteTitle,
  titleTemplate: "%s",
  meta: [
    {
      name: "keywords",
      content:
        "vue toast, nuxt toast, toast notifications, toastflow, vue toast library, nuxt module, toast messages, vue 3 notifications, nuxt toast plugin",
    },
    { name: "apple-mobile-web-app-title", content: "Toastflow" },
  ],
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Toastflow",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web",
        url: siteUrl,
        image: siteImage,
        description:
          "Accessible, typed toast notification library for Vue 3 and Nuxt with queues, loading toasts, action buttons, CSS-first theming, and a headless core.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        softwareVersion: libVersion,
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        downloadUrl: "https://www.npmjs.com/package/vue-toastflow",
        sameAs: [
          "https://github.com/adrianjanocko/toastflow",
          "https://www.npmjs.com/package/vue-toastflow",
          "https://www.npmjs.com/package/nuxt-toastflow",
          "https://www.npmjs.com/package/toastflow-core",
        ],
        author: {
          "@type": "Person",
          name: "Adrián Janočko",
          url: "https://www.linkedin.com/in/adrianjanocko",
        },
      }),
    },
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Toastflow",
        url: siteUrl,
        logo: "https://www.toastflow.top/web-app-manifest-512x512.png",
        sameAs: [
          "https://github.com/adrianjanocko/toastflow",
          "https://www.npmjs.com/package/vue-toastflow",
          "https://www.npmjs.com/package/nuxt-toastflow",
        ],
      }),
    },
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }),
    },
  ],
});

const GREETINGS: Record<Holiday, { title: string; description: string }> = {
  newyear: {
    title: "Happy New Year!",
    description: "Thanks for shipping with Toastflow this year.",
  },
  christmas: {
    title: "Merry Christmas!",
    description: "Have a cozy holiday.",
  },
  halloween: {
    title: "Happy Halloween!",
    description: "No scary toasts, promise.",
  },
  valentine: {
    title: "Happy Valentine's Day!",
    description: "Show your users some love.",
  },
  easter: {
    title: "Happy Easter!",
    description: "Enjoy the long weekend.",
  },
};

const GREETED_KEY = "tf-season-greeted";

const seasonMode = parseSeasonMode(runtimeConfig.public.seasonalMode);
// Resolved in the browser only: the page is prerendered, so a build-time
// date would freeze the season until the next deploy.
const season = ref<Season | null>(null);

function greet(next: Season | null) {
  if (!next || !isHoliday(next)) {
    return;
  }
  // Once per tab; every time in dev, to check the cards.
  if (!import.meta.dev && sessionStorage.getItem(GREETED_KEY) === next) {
    return;
  }
  sessionStorage.setItem(GREETED_KEY, next);
  toast.show({
    ...GREETINGS[next],
    containerId: "season",
    theme: next,
    duration: 6000,
    position: "top-left",
  });
}

onMounted(function () {
  season.value = resolveSeason(seasonMode, new Date());
  greet(season.value);
});
</script>

<template>
  <div class="home">
    <HomeSeason v-if="season" :season="season" />
    <HomeSeasonToast />

    <div class="home__wrap home__hero-wrap">
      <HomeHero :version="libVersion" />
    </div>

    <div class="home__wrap">
      <Studio :hydrate-on-idle="2000" />
    </div>

    <section
      id="install"
      class="home__wrap home__section"
      aria-labelledby="setup-title"
    >
      <h2 id="setup-title" class="home__h2">Set up in a minute</h2>
      <div class="home__setup">
        <figure class="home__setup-card">
          <figcaption>
            <UIcon name="i-tabler-brand-vue" class="size-4" /> Vue 3.4+
          </figcaption>
          <UiCode :code="vueSetup" />
        </figure>
        <figure class="home__setup-card">
          <figcaption>
            <UIcon name="i-tabler-brand-nuxt" class="size-4" /> Nuxt 3 and 4
          </figcaption>
          <UiCode :code="nuxtSetup" />
        </figure>
      </div>
    </section>

    <section class="home__wrap home__section" aria-labelledby="why-title">
      <h2 id="why-title" class="home__h2">Why Toastflow?</h2>
      <HomeFeatures :features="FEATURES" />
    </section>

    <div class="home__wrap home__section">
      <HomeFaq :faqs="FAQS" />
    </div>
  </div>
</template>

<style>
.home {
  position: relative;
  color: var(--site-text);
  display: grid;
  gap: 4.5rem;
  padding: 2.5rem 0 5rem;
}

.home__wrap {
  width: 100%;
  max-width: var(--ui-container);
  margin: 0 auto;
  padding: 0 1rem;
}

@media (min-width: 640px) {
  .home__wrap {
    padding: 0 1.5rem;
  }
}

/* Same gutters as the header and docs container (Nuxt UI lg:px-8). */
@media (min-width: 1024px) {
  .home__wrap {
    padding: 0 2rem;
  }
}

.home__hero-wrap {
  margin-bottom: -2.5rem;
}

.home__section {
  scroll-margin-top: calc(var(--ui-header-height, 4rem) + 1.5rem);
  display: grid;
  gap: 1.5rem;
}

.home__h2 {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.035em;
}

.home__setup {
  display: grid;
  align-items: start;
  gap: 1rem;
}

@media (min-width: 900px) {
  .home__setup {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.home__setup-card {
  display: grid;
  align-content: start;
  gap: 0.875rem;
  padding: 1rem 1.25rem 1.25rem;
  border-radius: var(--site-radius-lg);
  background: #000;
  color: #a1a1aa;
}

.dark .home__setup-card {
  border: 1px solid var(--site-line);
}

.home__setup-card figcaption {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
  font-weight: 600;
}
</style>

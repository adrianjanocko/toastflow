<script setup lang="ts">
import { ref } from "vue";
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from "reka-ui";

type Faq = { question: string; answer: string };

defineProps<{
  faqs: readonly Faq[];
}>();

const open = ref<string>("");
</script>

<template>
  <section class="faq" aria-labelledby="faq-title">
    <div class="faq__intro">
      <h2 id="faq-title" class="faq__title">Questions</h2>
      <p class="faq__text">
        Quick answers. The docs have a longer
        <NuxtLink to="/docs/more/faq">FAQ</NuxtLink> and a
        <NuxtLink to="/docs/more/comparisons">comparison</NuxtLink> with other
        Vue toast libraries.
      </p>
      <div class="faq__actions">
        <UiButton to="/docs/more/faq" icon="i-tabler-help-circle">
          All questions
        </UiButton>
        <FeedbackDialog />
      </div>
    </div>

    <!-- Answers stay in the HTML (force-mount) for search engines. -->
    <AccordionRoot v-model="open" type="single" collapsible class="faq__list">
      <AccordionItem
        v-for="faq in faqs"
        :key="faq.question"
        :value="faq.question"
        class="faq__item"
      >
        <AccordionHeader as="h3">
          <AccordionTrigger class="faq__question">
            {{ faq.question }}
            <UIcon name="i-tabler-plus" class="faq__icon" />
          </AccordionTrigger>
        </AccordionHeader>
        <!-- Reka zeroes transition-duration on its content node while it
             measures; the animated wrapper lives one level down. -->
        <AccordionContent force-mount>
          <div class="faq__answer">
            <div class="faq__answer-inner">
              <p>{{ faq.answer }}</p>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </AccordionRoot>
  </section>
</template>

<style>
.faq {
  display: grid;
  gap: 2rem;
}

.faq__intro {
  display: grid;
  align-content: start;
  gap: 0.75rem;
}

.faq__title {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.035em;
}

.faq__text {
  max-width: 40ch;
  line-height: 1.55;
  color: var(--site-muted);
}

.faq__text a {
  color: var(--site-text);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.faq__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

/* Accordion */
.faq__list {
  border-top: 1px solid var(--site-line);
}

.faq__item {
  border-bottom: 1px solid var(--site-line);
}

.faq__question {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.125rem 0;
  font-size: 1.0625rem;
  font-weight: 700;
  text-align: left;
}

.faq__question:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

.faq__icon {
  width: 1.125rem;
  height: 1.125rem;
  flex-shrink: 0;
  color: var(--site-muted);
  transition: transform 180ms ease-out;
}

.faq__question[data-state="open"] .faq__icon {
  transform: rotate(45deg);
}

/* Height animates through grid rows, so the content can stay mounted. */
/* State comes from the item: Reka leaves data-state off the content until
   its first open, which skipped the first animation. */
.faq__answer {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 180ms ease-out;
}

.faq__item[data-state="open"] .faq__answer {
  grid-template-rows: 1fr;
}

.faq__answer-inner {
  min-height: 0;
  overflow: hidden;
}

.faq__item[data-state="closed"] .faq__answer-inner {
  visibility: hidden;
  transition: visibility 0s 180ms;
}

.faq__answer p {
  max-width: 62ch;
  padding-bottom: 1.25rem;
  line-height: 1.6;
  color: var(--site-muted);
}

/* Intro left (sticky), answers right */
@media (min-width: 900px) {
  .faq {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 4rem;
  }

  .faq .faq__intro {
    position: sticky;
    top: calc(var(--ui-header-height, 4rem) + 2rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .faq__answer,
  .faq__icon {
    transition: none;
  }
}
</style>

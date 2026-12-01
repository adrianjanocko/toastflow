<script setup lang="ts">
import { ToastContainer } from "vue-toastflow";
import type { Holiday } from "~/utils/season";

// Holiday greetings render through the headless slot, so each one gets its
// own card. `theme` on the toast carries the holiday.

const EYEBROW: Record<Holiday, string> = {
  newyear: "New Year",
  christmas: "Christmas",
  halloween: "Halloween",
  valentine: "Valentine's",
  easter: "Easter",
};

function holidayOf(theme: string | undefined): Holiday {
  return (theme ?? "christmas") as Holiday;
}

function eyebrow(holiday: Holiday) {
  const now = new Date();
  // On 31 Dec the greeting already belongs to the coming year.
  const year =
    holiday === "newyear" && now.getMonth() === 11
      ? now.getFullYear() + 1
      : now.getFullYear();
  return `${EYEBROW[holiday]} ${year}`;
}

function yearDigits() {
  const now = new Date();
  const next =
    now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  return { from: String(next - 1).slice(-2), to: String(next).slice(-2) };
}
</script>

<template>
  <ToastContainer id="season" v-slot="{ toast, ui }">
    <div v-bind="ui.wrapperProps">
      <article
        v-bind="
          ui.getRootProps({
            class: ['season-toast', `season-toast--${holidayOf(toast.theme)}`],
          })
        "
      >
        <!-- Decoration layer, painted under the content. -->
        <div class="season-toast__fx" aria-hidden="true">
          <template v-if="holidayOf(toast.theme) === 'christmas'">
            <i v-for="n in 14" :key="n" :style="{ '--i': n }" />
          </template>
          <template v-else-if="holidayOf(toast.theme) === 'newyear'">
            <i v-for="n in 16" :key="n" :style="{ '--i': n }" />
          </template>
          <template v-else-if="holidayOf(toast.theme) === 'halloween'">
            <svg
              v-for="n in 3"
              :key="n"
              class="season-toast__bat"
              :style="{ '--i': n }"
              viewBox="0 0 24 12"
            >
              <path
                d="M12 4c-1-2-2-2-2-2l-1 2c-2-1-4-2-6-1 1 1 1 3 0 4 2 0 3 1 4 3 1-2 3-2 5-1 2-1 4-1 5 1 1-2 2-3 4-3-1-1-1-3 0-4-2-1-4 0-6 1l-1-2s-1 0-2 2z"
              />
            </svg>
          </template>
          <template v-else-if="holidayOf(toast.theme) === 'valentine'">
            <svg class="season-toast__pulse" viewBox="0 0 300 60">
              <path
                d="M0 34h70l10-14 12 30 16-46 14 44 10-14h168"
                pathLength="1"
              />
            </svg>
          </template>
          <template v-else>
            <i v-for="n in 10" :key="n" :style="{ '--i': n }" />
          </template>
        </div>

        <div class="season-toast__art" aria-hidden="true">
          <!-- Christmas: a gift whose lid keeps popping. -->
          <svg
            v-if="holidayOf(toast.theme) === 'christmas'"
            viewBox="0 0 48 48"
          >
            <g class="season-toast__lid">
              <path d="M24 14c-4-8-12-7-10-2 1 2 6 2 10 2z" class="st-red" />
              <path d="M24 14c4-8 12-7 10-2-1 2-6 2-10 2z" class="st-red" />
              <rect
                x="8"
                y="14"
                width="32"
                height="8"
                rx="2"
                class="st-white"
              />
              <rect x="21" y="14" width="6" height="8" class="st-red" />
            </g>
            <rect
              x="10"
              y="22"
              width="28"
              height="18"
              rx="2"
              class="st-green"
            />
            <rect x="21" y="22" width="6" height="18" class="st-red" />
          </svg>

          <!-- New Year: the year rolls over. -->
          <div
            v-else-if="holidayOf(toast.theme) === 'newyear'"
            class="season-toast__roll"
          >
            <span>{{ yearDigits().from }}</span>
            <span>{{ yearDigits().to }}</span>
          </div>

          <!-- Halloween: a pumpkin with a flickering face. -->
          <svg
            v-else-if="holidayOf(toast.theme) === 'halloween'"
            viewBox="0 0 48 48"
          >
            <path d="M23 12c0-4 2-6 5-7l1 2c-2 1-3 3-3 5z" class="st-stem" />
            <ellipse cx="17" cy="27" rx="10" ry="13" class="st-pumpkin" />
            <ellipse cx="31" cy="27" rx="10" ry="13" class="st-pumpkin" />
            <ellipse cx="24" cy="27" rx="9" ry="14" class="st-pumpkin-hi" />
            <g class="season-toast__face">
              <path d="M14 23l5-4 2 6z" />
              <path d="M34 23l-5-4-2 6z" />
              <path d="M14 31c4 4 16 4 20 0l-3 5-3-2-4 3-4-3-3 2z" />
            </g>
          </svg>

          <!-- Valentine's: a beating heart. -->
          <svg
            v-else-if="holidayOf(toast.theme) === 'valentine'"
            viewBox="0 0 48 48"
            class="season-toast__heart"
          >
            <path
              d="M24 40S8 30 8 19c0-6 4-10 9-10 3 0 5 2 7 5 2-3 4-5 7-5 5 0 9 4 9 10 0 11-16 21-16 21z"
            />
          </svg>

          <!-- Easter: a striped egg that wobbles and cracks. -->
          <svg v-else viewBox="0 0 48 48" class="season-toast__egg">
            <defs>
              <clipPath :id="`egg-${toast.id}`">
                <path
                  d="M24 6c8 0 14 13 14 22a14 14 0 0 1-28 0C10 19 16 6 24 6z"
                />
              </clipPath>
            </defs>
            <g :clip-path="`url(#egg-${toast.id})`">
              <rect width="48" height="48" class="st-egg" />
              <path d="M8 20l5-4 5 4 6-4 6 4 5-4 5 4v4H8z" class="st-pink" />
              <path d="M8 30l5 4 5-4 6 4 6-4 5 4 5-4v4H8z" class="st-blue" />
              <rect y="25" width="48" height="2" class="st-yellow" />
            </g>
            <path d="M15 22l4 3 3-4 4 4 3-3 4 2" class="season-toast__crack" />
          </svg>
        </div>

        <div class="season-toast__text">
          <span class="season-toast__eyebrow">
            <span class="season-toast__bars" aria-hidden="true">
              <span class="site-slant" /><span class="site-slant" /><span
                class="site-slant"
              />
            </span>
            {{ eyebrow(holidayOf(toast.theme)) }}
          </span>
          <strong class="season-toast__title">{{ toast.title }}</strong>
          <p v-if="toast.description" class="season-toast__desc">
            {{ toast.description }}
          </p>
        </div>

        <button v-bind="ui.getCloseProps({ class: 'season-toast__close' })">
          <UIcon name="i-tabler-x" class="size-3.5" />
        </button>

        <div
          v-if="ui.progress.show"
          v-bind="ui.progress.getTrackProps({ class: 'season-toast__track' })"
        >
          <div v-bind="ui.progress.getBarProps()" />
        </div>
      </article>
    </div>
  </ToastContainer>
</template>

<style>
.season-toast {
  --st-a: #fff;
  --st-b: #fff;
  --st-c: #fff;
  --st-glow: transparent;
  position: relative;
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr);
  align-items: center;
  gap: 0.875rem;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  padding: 0.875rem 2.5rem 1.125rem 0.875rem;
  border: 1px solid #1f2125;
  border-radius: var(--site-radius, 12px);
  background:
    radial-gradient(120% 140% at 0% 100%, var(--st-glow), transparent 60%), #000;
  color: #fff;
  font-family: var(--font-sans);
  box-shadow: 0 18px 40px -18px rgb(0 0 0 / 0.55);
}

.season-toast--christmas {
  --st-a: #ef4444;
  --st-b: #ffffff;
  --st-c: #10b981;
  --st-glow: rgb(16 185 129 / 0.22);
}

.season-toast--newyear {
  --st-a: #3b82f6;
  --st-b: #fbbf24;
  --st-c: #10b981;
  --st-glow: rgb(251 191 36 / 0.2);
}

.season-toast--halloween {
  --st-a: #f97316;
  --st-b: #a855f7;
  --st-c: #f97316;
  --st-glow: rgb(249 115 22 / 0.3);
}

.season-toast--valentine {
  --st-a: #f43f5e;
  --st-b: #ffffff;
  --st-c: #f43f5e;
  --st-glow: rgb(244 63 94 / 0.24);
}

.season-toast--easter {
  --st-a: #f9a8d4;
  --st-b: #a5b4fc;
  --st-c: #fde68a;
  --st-glow: rgb(165 180 252 / 0.22);
}

/* ---------- shared parts ---------- */

.season-toast__fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.season-toast__art {
  position: relative;
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: var(--site-radius-sm, 8px);
  background: #111214;
  border: 1px solid #1f2125;
}

.season-toast__art svg {
  width: 2.5rem;
  height: 2.5rem;
  overflow: visible;
}

.season-toast__text {
  position: relative;
  display: grid;
  gap: 0.125rem;
  min-width: 0;
}

.season-toast__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.125rem;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #a0a6b0;
}

.season-toast__bars {
  display: inline-flex;
  gap: 2px;
}

.season-toast__bars span {
  width: 0.625rem;
  height: 0.4375rem;
}

.season-toast__bars span:nth-child(1) {
  background: var(--st-a);
}

.season-toast__bars span:nth-child(2) {
  background: var(--st-b);
}

.season-toast__bars span:nth-child(3) {
  background: var(--st-c);
}

.season-toast__title {
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.season-toast__desc {
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.4;
  color: #a0a6b0;
}

.season-toast__close {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: grid;
  place-items: center;
  width: 1.625rem;
  height: 1.625rem;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #6b717b;
  cursor: pointer;
}

.season-toast__close:hover {
  background: #15171a;
  color: #fff;
}

.season-toast .season-toast__track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  border-radius: 0;
  background: #15171a;
}

.season-toast .season-toast__track .tf-toast-progress-bar {
  position: relative;
  overflow: hidden;
  background: var(--st-a);
}

/* ---------- Christmas ---------- */

.st-red {
  fill: #ef4444;
}

.st-white {
  fill: #fff;
}

.st-green {
  fill: #10b981;
}

.season-toast__lid {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: st-lid 2.4s cubic-bezier(0.3, 1.6, 0.5, 1) infinite;
}

@keyframes st-lid {
  0%,
  55%,
  100% {
    transform: translateY(0) rotate(0);
  }
  65% {
    transform: translateY(-7px) rotate(-12deg);
  }
  78% {
    transform: translateY(-3px) rotate(6deg);
  }
}

.season-toast--christmas .season-toast__fx i {
  position: absolute;
  top: -6px;
  left: calc(var(--i) * 7.2%);
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #fff;
  opacity: 0.7;
  animation: st-snow calc(2.6s + var(--i) * 0.23s) linear infinite;
  animation-delay: calc(var(--i) * -0.41s);
}

@keyframes st-snow {
  to {
    transform: translate(12px, 110px);
  }
}

/* Candy cane progress. */
.season-toast--christmas .season-toast__track .tf-toast-progress-bar {
  background: repeating-linear-gradient(-45deg, #ef4444 0 6px, #fff 6px 12px);
}

/* ---------- New Year ---------- */

.season-toast__roll {
  height: 1.75rem;
  overflow: hidden;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.75rem;
  letter-spacing: -0.05em;
  font-variant-numeric: tabular-nums;
}

.season-toast__roll span {
  display: block;
  animation: st-roll 3s cubic-bezier(0.7, 0, 0.2, 1) infinite;
}

.season-toast__roll span:last-child {
  background: linear-gradient(90deg, #fbbf24, #fff, #fbbf24);
  background-clip: text;
  color: transparent;
}

@keyframes st-roll {
  0%,
  30% {
    transform: translateY(0);
  }
  45%,
  90% {
    transform: translateY(-100%);
  }
  100% {
    transform: translateY(0);
  }
}

.season-toast--newyear .season-toast__fx i {
  position: absolute;
  top: 50%;
  left: 2.6rem;
  width: 0.5rem;
  height: 0.3125rem;
  clip-path: polygon(22% 0, 100% 0, 78% 100%, 0 100%);
  background: var(--st-a);
  animation: st-burst 1.8s cubic-bezier(0.1, 0.8, 0.3, 1) infinite;
  animation-delay: calc(var(--i) * 0.07s);
}

.season-toast--newyear .season-toast__fx i:nth-child(3n) {
  background: var(--st-b);
}

.season-toast--newyear .season-toast__fx i:nth-child(3n + 1) {
  background: var(--st-c);
}

@keyframes st-burst {
  0% {
    transform: translate(0, 0) rotate(0);
    opacity: 1;
  }
  100% {
    transform: translate(
        calc(cos(var(--i) * 22.5deg) * 90px + 60px),
        calc(sin(var(--i) * 22.5deg) * 50px)
      )
      rotate(calc(var(--i) * 80deg));
    opacity: 0;
  }
}

.season-toast--newyear .season-toast__track .tf-toast-progress-bar {
  background: linear-gradient(90deg, #3b82f6, #fbbf24, #10b981);
}

/* ---------- Halloween ---------- */

.st-pumpkin {
  fill: #ea580c;
}

.st-pumpkin-hi {
  fill: #f97316;
}

.st-stem {
  fill: #65a30d;
}

.season-toast__face {
  fill: #fde047;
  animation: st-flicker 1.6s steps(1) infinite;
}

@keyframes st-flicker {
  0%,
  100% {
    fill: #fde047;
    filter: drop-shadow(0 0 3px #fde047);
  }
  20% {
    fill: #7c2d12;
    filter: none;
  }
  24% {
    fill: #fde047;
    filter: drop-shadow(0 0 3px #fde047);
  }
  60% {
    fill: #facc15;
    filter: drop-shadow(0 0 6px #f97316);
  }
}

.season-toast__bat {
  position: absolute;
  top: calc(var(--i) * 18%);
  left: -30px;
  width: 22px;
  height: 11px;
  fill: #a855f7;
  opacity: 0.8;
  animation: st-bat calc(3s + var(--i) * 0.8s) linear infinite;
  animation-delay: calc(var(--i) * -1.1s);
}

@keyframes st-bat {
  0% {
    transform: translate(0, 0) scaleY(1);
  }
  25% {
    transform: translate(110px, -6px) scaleY(0.4);
  }
  50% {
    transform: translate(220px, 4px) scaleY(1);
  }
  75% {
    transform: translate(330px, -4px) scaleY(0.4);
  }
  100% {
    transform: translate(440px, 0) scaleY(1);
  }
}

.season-toast--halloween .season-toast__track .tf-toast-progress-bar {
  background: #f97316;
  box-shadow: 0 0 10px #f97316;
}

/* ---------- Valentine's ---------- */

.season-toast__heart path {
  fill: #f43f5e;
}

.season-toast__heart {
  animation: st-beat 1.1s ease-in-out infinite;
}

@keyframes st-beat {
  0%,
  40%,
  100% {
    transform: scale(1);
  }
  10% {
    transform: scale(1.18);
  }
  25% {
    transform: scale(1.08);
  }
}

.season-toast__pulse {
  position: absolute;
  left: 0;
  bottom: 0.5rem;
  width: 100%;
  height: 60%;
  opacity: 0.35;
}

.season-toast__pulse path {
  fill: none;
  stroke: #f43f5e;
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-dasharray: 0.35 1;
  animation: st-ekg 2.2s linear infinite;
}

@keyframes st-ekg {
  from {
    stroke-dashoffset: 1.35;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.season-toast--valentine .season-toast__track .tf-toast-progress-bar {
  background: linear-gradient(90deg, #f43f5e, #fda4af);
}

/* ---------- Easter ---------- */

.st-egg {
  fill: #fef3c7;
}

.st-pink {
  fill: #f9a8d4;
}

.st-blue {
  fill: #a5b4fc;
}

.st-yellow {
  fill: #fde68a;
}

.season-toast__egg {
  transform-origin: 50% 90%;
  animation: st-wobble 2.4s ease-in-out infinite;
}

@keyframes st-wobble {
  0%,
  50%,
  100% {
    transform: rotate(0);
  }
  60% {
    transform: rotate(-10deg);
  }
  70% {
    transform: rotate(8deg);
  }
  80% {
    transform: rotate(-4deg);
  }
}

.season-toast__crack {
  fill: none;
  stroke: #78350f;
  stroke-width: 1.2;
  stroke-linejoin: round;
  stroke-dasharray: 30;
  stroke-dashoffset: 30;
  animation: st-crack 2.4s ease-in-out infinite;
}

@keyframes st-crack {
  0%,
  55% {
    stroke-dashoffset: 30;
  }
  85%,
  100% {
    stroke-dashoffset: 0;
  }
}

.season-toast--easter .season-toast__fx i {
  position: absolute;
  bottom: -8px;
  left: calc(var(--i) * 9.5%);
  width: 5px;
  height: 7px;
  border-radius: 50%;
  background: var(--st-a);
  opacity: 0.6;
  animation: st-float calc(3s + var(--i) * 0.3s) ease-in infinite;
  animation-delay: calc(var(--i) * -0.5s);
}

.season-toast--easter .season-toast__fx i:nth-child(3n) {
  background: var(--st-b);
}

.season-toast--easter .season-toast__fx i:nth-child(3n + 1) {
  background: var(--st-c);
}

@keyframes st-float {
  to {
    transform: translateY(-110px);
    opacity: 0;
  }
}

.season-toast--easter .season-toast__track .tf-toast-progress-bar {
  background: linear-gradient(90deg, #f9a8d4, #a5b4fc, #fde68a, #86efac);
}

@media (prefers-reduced-motion: reduce) {
  /* The timer bar keeps its animation: it has to shrink. */
  .season-toast *:not(.tf-toast-progress-bar) {
    animation: none !important;
  }
}
</style>

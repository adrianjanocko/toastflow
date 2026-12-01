<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { Season } from "~/utils/season";

const props = defineProps<{
  season: Season;
}>();

type Motion = "fall" | "rise" | "float";
type Shape = "dot" | "leaf" | "heart";
type Look = {
  motion: Motion;
  shape: Shape;
  light: string[];
  dark: string[];
  /** Screen pixels per particle: higher is sparser. */
  density: number;
  size: [number, number];
  speed: [number, number];
  flicker?: boolean;
};

type Particle = {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  spin: number;
  alpha: number;
  tint: number;
};

const SNOW = { light: ["#c3ccda"], dark: ["#ffffff"] };

const LOOKS: Record<Season, Look> = {
  winter: {
    motion: "fall",
    shape: "dot",
    ...SNOW,
    density: 32_000,
    size: [0.8, 2],
    speed: [0.2, 0.6],
  },
  christmas: {
    motion: "fall",
    shape: "dot",
    ...SNOW,
    density: 12_000,
    size: [1, 2.8],
    speed: [0.25, 0.9],
  },
  newyear: {
    motion: "rise",
    shape: "dot",
    light: ["#f59e0b", "#3b82f6", "#ec4899", "#10b981"],
    dark: ["#fcd34d", "#93c5fd", "#f9a8d4", "#6ee7b7"],
    density: 16_000,
    size: [0.8, 2.2],
    speed: [0.3, 0.9],
    flicker: true,
  },
  halloween: {
    motion: "rise",
    shape: "dot",
    light: ["#f97316", "#ea580c"],
    dark: ["#fb923c", "#f97316"],
    density: 24_000,
    size: [0.8, 2],
    speed: [0.2, 0.6],
    flicker: true,
  },
  valentine: {
    motion: "rise",
    shape: "heart",
    light: ["#f43f5e", "#fb7185"],
    dark: ["#fb7185", "#fda4af"],
    density: 40_000,
    size: [3, 6],
    speed: [0.2, 0.5],
  },
  easter: {
    motion: "fall",
    shape: "leaf",
    light: ["#f472b6", "#818cf8", "#facc15", "#4ade80"],
    dark: ["#f9a8d4", "#a5b4fc", "#fde68a", "#86efac"],
    density: 26_000,
    size: [2, 3.5],
    speed: [0.25, 0.6],
  },
  spring: {
    motion: "fall",
    shape: "leaf",
    light: ["#f9a8d4", "#f472b6"],
    dark: ["#fbcfe8", "#f9a8d4"],
    density: 34_000,
    size: [2, 3.5],
    speed: [0.25, 0.6],
  },
  summer: {
    motion: "float",
    shape: "dot",
    light: ["#ca8a04"],
    dark: ["#fde047"],
    density: 42_000,
    size: [1, 2.2],
    speed: [0.1, 0.3],
    flicker: true,
  },
  autumn: {
    motion: "fall",
    shape: "leaf",
    light: ["#ea580c", "#d97706", "#b45309"],
    dark: ["#fb923c", "#fbbf24", "#d97706"],
    density: 30_000,
    size: [2.5, 4.5],
    speed: [0.3, 0.8],
  },
};

const canvas = ref<HTMLCanvasElement | null>(null);
let particles: Particle[] = [];
let frame = 0;
let tick = 0;
let isDark = false;
let width = 0;
let height = 0;

function random([min, max]: [number, number]) {
  return min + Math.random() * (max - min);
}

function spawn(isInitial: boolean): Particle {
  const look = LOOKS[props.season];
  const edge = look.motion === "rise" ? height + 8 : -8;
  return {
    x: Math.random() * width,
    y: isInitial || look.motion === "float" ? Math.random() * height : edge,
    r: random(look.size),
    speed: random(look.speed),
    phase: Math.random() * Math.PI * 2,
    spin: Math.random() * Math.PI * 2,
    alpha: random([0.35, 0.9]),
    tint: Math.floor(Math.random() * 4),
  };
}

function readMode() {
  isDark = document.documentElement.classList.contains("dark");
}

function resize() {
  const el = canvas.value;
  if (!el) {
    return;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  el.width = width * dpr;
  el.height = height * dpr;
  el.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round((width * height) / LOOKS[props.season].density);
  particles = Array.from({ length: Math.min(count, 140) }, () => spawn(true));
}

function move(p: Particle, motion: Motion) {
  p.phase += 0.01 + p.speed * 0.01;
  p.spin += 0.01 + p.speed * 0.02;
  if (motion === "float") {
    p.x += Math.cos(p.phase) * p.speed;
    p.y += Math.sin(p.phase * 0.7) * p.speed;
    return p.x < -8 || p.x > width + 8 || p.y < -8 || p.y > height + 8;
  }
  const isRising = motion === "rise";
  p.y += isRising ? -p.speed : p.speed;
  p.x += Math.sin(p.phase) * 0.4;
  return isRising ? p.y < -8 : p.y > height + 8;
}

function paint(ctx: CanvasRenderingContext2D, p: Particle, shape: Shape) {
  ctx.beginPath();
  if (shape === "dot") {
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  } else if (shape === "leaf") {
    ctx.ellipse(p.x, p.y, p.r * 1.7, p.r, p.spin, 0, Math.PI * 2);
  } else {
    const s = p.r / 4;
    ctx.moveTo(p.x, p.y + 3 * s);
    ctx.bezierCurveTo(
      p.x - 5 * s,
      p.y - s,
      p.x - 2 * s,
      p.y - 5 * s,
      p.x,
      p.y - 2 * s,
    );
    ctx.bezierCurveTo(
      p.x + 2 * s,
      p.y - 5 * s,
      p.x + 5 * s,
      p.y - s,
      p.x,
      p.y + 3 * s,
    );
  }
  ctx.fill();
}

function draw() {
  const ctx = canvas.value?.getContext("2d");
  if (!ctx) {
    return;
  }
  tick += 1;
  // Color mode can flip at any time; checking once a second is enough.
  if (tick % 60 === 0) {
    readMode();
  }
  const look = LOOKS[props.season];
  const colors = isDark ? look.dark : look.light;
  ctx.clearRect(0, 0, width, height);
  for (const p of particles) {
    if (move(p, look.motion)) {
      Object.assign(p, spawn(false));
    }
    const flicker = look.flicker ? 0.55 + 0.45 * Math.sin(p.phase * 3) : 1;
    ctx.globalAlpha = p.alpha * flicker;
    ctx.fillStyle = colors[p.tint % colors.length]!;
    paint(ctx, p, look.shape);
  }
  frame = requestAnimationFrame(draw);
}

function start() {
  cancelAnimationFrame(frame);
  readMode();
  resize();
  frame = requestAnimationFrame(draw);
}

let isReducedMotion = false;

onMounted(function () {
  isReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (isReducedMotion) {
    return;
  }
  window.addEventListener("resize", resize);
  start();
});

watch(
  () => props.season,
  function () {
    if (!isReducedMotion) {
      start();
    }
  },
  { flush: "post" },
);

onBeforeUnmount(function () {
  cancelAnimationFrame(frame);
  window.removeEventListener("resize", resize);
});
</script>

<template>
  <canvas ref="canvas" class="home-season" aria-hidden="true" />
</template>

<style>
.home-season {
  position: fixed;
  inset: 0;
  /* Under everything: the UApp root is an isolated stacking context with a
     transparent background, so -1 still paints above the page background. */
  z-index: -1;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>

<script lang="ts" setup>
// Docs og:image in the site style; overrides the Docus "Docs" template.
const { title, description, headline } = defineProps<{
  title?: string;
  description?: string;
  headline?: string;
}>();

// Docus cuts the description to a character budget, sometimes mid-word.
// A description that does not end a sentence was cut: end on a whole word.
function shorten(text: string | undefined, max: number): string {
  const value = (text ?? "").trim().slice(0, max);
  if (!value || /[.!?]$/.test(value)) {
    return value;
  }
  const lastSpace = value.lastIndexOf(" ");
  const whole = lastSpace > 0 ? value.slice(0, lastSpace) : value;
  return `${whole.replace(/[,;:]$/, "")}…`;
}
</script>

<template>
  <div
    class="w-full h-full flex flex-col justify-between bg-white px-[80px] py-[64px] font-sans"
    style="font-family: &quot;Schibsted Grotesk&quot;, sans-serif"
  >
    <div class="flex items-center">
      <svg width="61" height="50" viewBox="23 28 55 45">
        <path d="M23 43 38 28h30L53 43z" fill="#3b82f6" />
        <path d="M28 58 43 43h30L58 58z" fill="#000000" />
        <path d="M33 73 48 58h30L63 73z" fill="#10b981" />
      </svg>
      <div class="ml-[18px] text-[40px] font-bold text-black tracking-tight">
        Toastflow
      </div>
    </div>

    <div class="flex flex-col">
      <div
        v-if="headline"
        class="flex text-[24px] font-bold uppercase tracking-[0.06em] text-[#71717a] mb-5"
      >
        {{ headline }}
      </div>
      <div
        v-if="title"
        class="text-[64px] font-bold text-black leading-[1.05] tracking-tight max-w-[1000px]"
      >
        {{ title }}
      </div>
      <div
        v-if="description"
        class="mt-6 text-[28px] text-[#52525b] leading-[1.4] max-w-[960px]"
      >
        {{ shorten(description, 150) }}
      </div>
    </div>

    <div class="flex items-center justify-between">
      <div class="text-[24px] text-[#71717a]">toastflow.top</div>
      <svg width="216" height="20" viewBox="0 0 216 20">
        <path d="M10 0h58l-10 20H0z" fill="#3b82f6" />
        <path d="M84 0h58l-10 20H74z" fill="#000000" />
        <path d="M158 0h58l-10 20h-58z" fill="#10b981" />
      </svg>
    </div>
  </div>
</template>

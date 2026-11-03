<script setup lang="ts">
import type { ToastAlignment, ToastProgressAlignment } from "vue-toastflow";
import type { ToastPosition, ToastType } from "toastflow-core";
import SectionHeading from "../SectionHeading.vue";
import ToggleGrid from "../ToggleGrid.vue";
import Button from "../Button.vue";
import InputField from "../InputField.vue";
import Card from "@/components/card/Card.vue";
import CardLayout from "@/components/card/CardLayout.vue";

defineProps<{
  position: ToastPosition;
  alignment: ToastAlignment;
  progressAlignment: ToastProgressAlignment;
  type: ToastType;
  theme: string;
  accentColor: string;
  bg: string;
  simulateFailure: boolean;
}>();

const emit = defineEmits<{
  "update:position": [ToastPosition];
  "update:alignment": [ToastAlignment];
  "update:progressAlignment": [ToastProgressAlignment];
  "update:type": [ToastType];
  "update:theme": [string];
  "update:accentColor": [string];
  "update:bg": [string];
  "update:simulateFailure": [boolean];
}>();

// `label` is the short visible text; `name` disambiguates the top/bottom rows
// for tooltips and screen readers.
const positionOptions: {
  value: ToastPosition;
  label: string;
  name: string;
  icon: string;
}[] = [
  {
    value: "top-left",
    label: "Left",
    name: "Top left",
    icon: "i-tabler-arrow-up-left",
  },
  {
    value: "top-center",
    label: "Center",
    name: "Top center",
    icon: "i-tabler-arrow-up",
  },
  {
    value: "top-right",
    label: "Right",
    name: "Top right",
    icon: "i-tabler-arrow-up-right",
  },
  {
    value: "bottom-left",
    label: "Left",
    name: "Bottom left",
    icon: "i-tabler-arrow-down-left",
  },
  {
    value: "bottom-center",
    label: "Center",
    name: "Bottom center",
    icon: "i-tabler-arrow-down",
  },
  {
    value: "bottom-right",
    label: "Right",
    name: "Bottom right",
    icon: "i-tabler-arrow-down-right",
  },
];

function readColor(event: Event) {
  return (event.target as HTMLInputElement).value;
}

// Native color pickers need a hex value; fall back to a neutral swatch when
// the field is empty or holds a non-hex CSS color.
function toPickerValue(value: string) {
  return /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim() : "#94a3b8";
}

const alignmentOptions: {
  value: ToastAlignment;
  label: string;
  icon: string;
}[] = [
  { value: "left", label: "Left", icon: "i-tabler-arrow-left" },
  { value: "right", label: "Right", icon: "i-tabler-arrow-right" },
];

const progressAlignmentOptions: {
  value: ToastProgressAlignment;
  label: string;
  icon: string;
}[] = [
  {
    value: "left-to-right",
    label: "Left-to-right",
    icon: "i-tabler-arrow-move-right",
  },
  {
    value: "right-to-left",
    label: "Right-to-left",
    icon: "i-tabler-arrow-move-left",
  },
];

const typeOptions: { value: ToastType; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "loading", label: "Loading" },
  { value: "success", label: "Success" },
  { value: "error", label: "Error" },
  { value: "warning", label: "Warning" },
  { value: "info", label: "Info" },
  { value: "custom", label: "Custom" },
];
</script>

<template>
  <Card>
    <div>
      <SectionHeading text="Position" />
      <div class="grid grid-cols-3 gap-2">
        <Button
          v-for="option in positionOptions"
          :key="option.value"
          variant="toggle"
          :model-value="position === option.value"
          class="group flex flex-col items-center justify-center rounded-2xl px-2 py-2 text-[0.7rem] font-medium"
          :tooltip="option.name"
          :aria-label="option.name"
          @update:model-value="emit('update:position', option.value)"
        >
          <UIcon :name="option.icon" class="size-4" />
          <span class="text-[0.6rem] uppercase tracking-[0.16em]">
            {{ option.label }}
          </span>
        </Button>
      </div>
    </div>

    <div>
      <SectionHeading text="Data Alignment" />
      <ToggleGrid
        :options="alignmentOptions"
        :active-value="alignment"
        :columns="2"
        @update:value="emit('update:alignment', $event as ToastAlignment)"
      />
    </div>

    <div>
      <SectionHeading text="Progress Alignment" />
      <ToggleGrid
        :options="progressAlignmentOptions"
        :active-value="progressAlignment"
        :columns="2"
        @update:value="
          emit('update:progressAlignment', $event as ToastProgressAlignment)
        "
      />
    </div>

    <div>
      <SectionHeading text="Type" />
      <CardLayout wrap>
        <Button
          v-for="t in typeOptions"
          :key="t.value"
          variant="pill"
          :model-value="type === t.value"
          @click="emit('update:type', t.value)"
          class="gap-2"
          :tooltip="t.label"
        >
          <span
            class="h-1.5 w-1.5 rounded-full"
            :class="{
              'bg-gray-600': t.value === 'default',
              'bg-yellow-600': t.value === 'loading',
              'bg-emerald-600': t.value === 'success',
              'bg-rose-600': t.value === 'error',
              'bg-amber-600': t.value === 'warning',
              'bg-sky-600': t.value === 'info',
              'bg-violet-600': t.value === 'custom',
            }"
          />
          <span>{{ t.label }}</span>
        </Button>
      </CardLayout>

      <div v-if="type === 'loading'" class="mt-2">
        <Button
          variant="toggle"
          :model-value="simulateFailure"
          tooltip="Reject the demo promise so the error state shows"
          @update:model-value="emit('update:simulateFailure', $event)"
        >
          Simulate failure
        </Button>
      </div>
    </div>

    <div>
      <SectionHeading text="Appearance" />
      <CardLayout>
        <InputField
          label="Theme (accent class)"
          :model-value="theme"
          placeholder="e.g. brand → tf-toast-accent--brand"
          @update:model-value="emit('update:theme', String($event))"
        />

        <div class="grid grid-cols-2 gap-2">
          <div class="grid grid-cols-[1fr_auto] items-end gap-1">
            <InputField
              label="Accent color"
              :model-value="accentColor"
              placeholder="e.g. #0f766e"
              @update:model-value="emit('update:accentColor', String($event))"
            />
            <input
              type="color"
              class="h-8 w-8 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
              aria-label="Pick accent color"
              :value="toPickerValue(accentColor)"
              @input="emit('update:accentColor', readColor($event))"
            />
          </div>

          <div class="grid grid-cols-[1fr_auto] items-end gap-1">
            <InputField
              label="Background"
              :model-value="bg"
              placeholder="e.g. #ffffff"
              @update:model-value="emit('update:bg', String($event))"
            />
            <input
              type="color"
              class="h-8 w-8 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
              aria-label="Pick background color"
              :value="toPickerValue(bg)"
              @input="emit('update:bg', readColor($event))"
            />
          </div>
        </div>
      </CardLayout>
    </div>
  </Card>
</template>

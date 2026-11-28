<script setup lang="ts">
import { computed } from "vue";
import { CSS_GROUPS, type CssFieldKey } from "~/data/css-fields";

// The `css` fields of one part, shared by the Style section and the preview
// popovers so both edit the same values.
const props = defineProps<{
  group: string;
  only?: readonly CssFieldKey[];
}>();

const { state } = usePlayground();

const fields = computed(() => {
  const group = CSS_GROUPS.find((item) => item.id === props.group);
  const all = group?.fields ?? [];
  return props.only
    ? all.filter((field) => props.only!.includes(field.key))
    : all;
});
</script>

<template>
  <div class="css-fields">
    <UiField
      v-for="field in fields"
      :key="field.key"
      v-model="state.css[field.key]"
      :label="field.label"
      :input="field.input"
      :placeholder="field.placeholder"
      :hint="
        field.cssVar
          ? `css.${field.key} → ${field.cssVar}`
          : `css.${field.key}: sets text, title and progress colors at once.`
      "
    />
  </div>
</template>

<style>
.css-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.625rem 0.5rem;
}
</style>

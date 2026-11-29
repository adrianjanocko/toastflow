<script setup lang="ts">
import { ToastContainer } from "vue-toastflow";

// Renders the headless slot snippets from the docs (Show on those blocks
// sends toasts with containerId "docs-headless"). Markup and styles match
// the Basic Slot snippet; buttons and progress match the other snippets.
</script>

<template>
  <ToastContainer id="docs-headless" v-slot="{ toast, ui }">
    <div v-bind="ui.wrapperProps">
      <article v-bind="ui.getRootProps({ class: 'my-toast' })">
        <strong>{{ toast.title }}</strong>
        <p v-if="toast.description">{{ toast.description }}</p>

        <div v-if="ui.buttons.has" class="my-toast__buttons">
          <button
            v-for="button in ui.buttons.items"
            :key="button.id"
            v-bind="ui.getButtonProps(button)"
          >
            {{ button.label }}
          </button>
        </div>

        <div v-if="ui.progress.show" v-bind="ui.progress.getTrackProps()">
          <div v-bind="ui.progress.getBarProps()" />
        </div>

        <button v-bind="ui.getCloseProps({ class: 'my-toast__close' })">
          ✕
        </button>
      </article>
    </div>
  </ToastContainer>
</template>

<style scoped>
.my-toast {
  position: relative;
  display: grid;
  gap: 4px;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  padding: 14px 44px 14px 16px;
  border: 1px solid #27272a;
  border-radius: 12px;
  background: #0a0a0a;
  color: #fafafa;
  font-size: 13px;
}

.my-toast p {
  margin: 0;
  color: #a1a1aa;
}

.my-toast__close {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #a1a1aa;
  cursor: pointer;
}

.my-toast__close:hover {
  background: #1c1c20;
  color: #fafafa;
}

.my-toast__buttons {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}

.my-toast__buttons button {
  height: 26px;
  padding: 0 10px;
  border: 1px solid #2e2e33;
  border-radius: 7px;
  background: #17171a;
  color: #fafafa;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.my-toast__buttons button:hover {
  background: #1f1f23;
}

.my-toast :deep(.tf-toast-progress) {
  height: 3px;
  margin-top: 8px;
  border-radius: 999px;
  background: #1c1c20;
}

.my-toast :deep(.tf-toast-progress-bar) {
  background: #fafafa;
}
</style>

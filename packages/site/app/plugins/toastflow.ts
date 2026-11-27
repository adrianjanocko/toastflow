import { createToastflow } from "vue-toastflow";

// Styles come from nuxt.config `css` so they are in the server-rendered HTML
// (the runtime injection only runs in the browser).
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createToastflow({}, { css: false }));
});

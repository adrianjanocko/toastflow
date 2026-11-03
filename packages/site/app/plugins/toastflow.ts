import { createToastflow } from "vue-toastflow";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createToastflow());
});

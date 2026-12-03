import type { App, Plugin } from "vue";
import {
  createToastStore,
  type ToastConfig,
  type ToastErrorHandler,
} from "toastflow-core";
import { defaultToastErrorHandler, setToastErrorHandler } from "./errors";
import { toastStoreKey } from "./symbols";
import { setToastStore } from "./toast";
import toastflowStyles from "./styles.css?raw";

const TOASTFLOW_STYLE_ATTR = "data-toastflow-styles";
let hasInjectedStyles = false;

export interface ToastflowPluginOptions {
  css?: boolean;
  /**
   * Receives errors thrown by toast hooks, listeners, loading resolvers, the
   * sanitizer and the createdAt formatter. Default: logged in development,
   * silent in production builds.
   */
  onError?: ToastErrorHandler;
}

export function injectToastflowStyles(): void {
  if (hasInjectedStyles || typeof document === "undefined") {
    return;
  }

  const existing = document.head.querySelector<HTMLStyleElement>(
    `style[${TOASTFLOW_STYLE_ATTR}]`,
  );
  if (existing) {
    hasInjectedStyles = true;
    return;
  }

  const style = document.createElement("style");
  style.setAttribute(TOASTFLOW_STYLE_ATTR, "true");
  style.textContent = toastflowStyles;
  document.head.appendChild(style);
  hasInjectedStyles = true;
}

export function createToastflow(
  config: Partial<ToastConfig> = {},
  options: ToastflowPluginOptions = {},
): Plugin {
  const onError = options.onError ?? defaultToastErrorHandler;
  setToastErrorHandler(onError);
  const store = createToastStore(config, { onError });

  setToastStore(store);

  return {
    install(app: App) {
      if (options.css !== false) {
        injectToastflowStyles();
      }
      app.provide(toastStoreKey, store);
    },
  };
}

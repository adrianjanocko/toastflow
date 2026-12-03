import type { ToastErrorHandler, ToastErrorSource } from "toastflow-core";

declare const process: { env: { NODE_ENV?: string } };

// Same signal Vue's own esm-bundler build relies on: bundlers replace
// `process.env.NODE_ENV` in dependencies. Unbundled (no `process`) counts as
// development so problems are still visible there.
export function isProductionBuild(): boolean {
  try {
    return process.env.NODE_ENV === "production";
  } catch {
    return false;
  }
}

// Development: log caught errors. Production: stay silent so end users never
// see library noise in their console — pass `onError` to report them instead.
export const defaultToastErrorHandler: ToastErrorHandler = function (
  error,
  info,
) {
  if (isProductionBuild()) {
    return;
  }
  console.error(`[vue-toastflow] ${info.source} threw:`, error);
};

let currentHandler: ToastErrorHandler = defaultToastErrorHandler;

export function setToastErrorHandler(handler: ToastErrorHandler): void {
  currentHandler = handler;
}

// Renderer-side errors (sanitizer, createdAtFormatter) go through the same
// handler as the store's, so one `onError` covers everything.
export function reportToastError(
  error: unknown,
  source: ToastErrorSource,
): void {
  try {
    currentHandler(error, { source });
  } catch {
    // A throwing handler must not break rendering.
  }
}

export function warnInDev(message: string): void {
  if (!isProductionBuild()) {
    console.warn(`[vue-toastflow] ${message}`);
  }
}

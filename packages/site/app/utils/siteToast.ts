import { toast } from "vue-toastflow";

// The site reports its own problems with Toastflow itself. Messages are
// written for visitors; internals (stack traces, server details) stay out.

export function siteError(title: string, description = "") {
  if (import.meta.client) {
    toast.error({ title, description, duration: 6000 });
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard) {
      throw new Error("Clipboard API unavailable");
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    siteError(
      "Could not copy",
      "Your browser blocked the clipboard. Select the text and copy it manually.",
    );
    return false;
  }
}

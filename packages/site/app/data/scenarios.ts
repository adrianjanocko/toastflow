import type { Playground } from "~/composables/usePlayground";

type PlaygroundState = Playground["state"];

let buttonSeq = 0;

function button(label: string): PlaygroundState["buttons"][number] {
  buttonSeq += 1;
  return {
    id: `scenario-button-${buttonSeq}`,
    mode: "label",
    value: label,
    className: "",
    ariaLabel: "",
    dismissOnClick: true,
    dismissAfterClick: false,
  };
}

export type Scenario = {
  id: string;
  name: string;
  summary: string;
  icon: string;
  /** The complete setup, applied on top of the defaults. */
  patch: () => Partial<PlaygroundState>;
  /** A flow (loading, update, burst) instead of a single toast. */
  flow?: Record<string, unknown>;
  /** Custom playback; wins over `flow`. */
  play?: (pg: Playground) => void;
};

// Real-world flows. Each one replaces the playground setup (nothing from the
// previous scenario carries over), so options, preview and code show how it
// is built. Reset goes back to the defaults.
export const SCENARIOS: readonly Scenario[] = [
  {
    id: "undo",
    name: "Undo",
    summary: "Delete, then undo",
    icon: "i-tabler-arrow-back-up",
    patch: () => ({
      position: "bottom-left",
      look: "ink",
      width: 360,
      type: "default",
      title: "Message deleted",
      description: "It moves to the trash in 8 seconds.",
      duration: 8000,
      enableButtons: true,
      buttons: [button("Undo")],
    }),
  },
  {
    id: "loading",
    name: "Loading",
    summary: "Spinner, then done",
    icon: "i-tabler-loader-2",
    patch: () => ({
      position: "top-center",
      look: "minimal",
      width: 340,
      type: "loading",
    }),
    flow: {
      kind: "loading",
      loadingTitle: "Publishing your post",
      loadingDescription: "This takes a moment.",
      resultType: "success",
      resultTitle: "Post published",
      resultDescription: "It is live on your profile.",
    },
  },
  {
    id: "progress",
    name: "Upload",
    summary: "Progress you set",
    icon: "i-tabler-upload",
    patch: () => ({
      position: "bottom-right",
      look: "minimal",
      width: 340,
      type: "loading",
      title: "Uploading 5 photos",
      description: "Keep this tab open.",
    }),
    flow: {
      kind: "progress",
      steps: 5,
      resultType: "success",
      resultTitle: "Photos uploaded",
      resultDescription: "All 5 are in your album.",
    },
  },
  {
    id: "retry",
    name: "Retry",
    summary: "Error with a retry",
    icon: "i-tabler-refresh-alert",
    patch: () => ({
      position: "top-right",
      look: "solid",
      width: 380,
      type: "error",
      title: "Could not save changes",
      description: "The connection dropped. Your edits are still here.",
      duration: 0,
      enableButtons: true,
      buttons: [button("Retry")],
    }),
  },
  {
    id: "offline",
    name: "Offline",
    summary: "Updated in place",
    icon: "i-tabler-wifi-off",
    patch: () => ({
      position: "bottom-center",
      look: "soft",
      width: 380,
      type: "warning",
      title: "You are offline",
      description: "We will sync when the connection is back.",
      duration: 0,
      closeButton: false,
    }),
    flow: {
      kind: "update",
      afterMs: 2500,
      resultType: "success",
      resultTitle: "Back online",
      resultDescription: "Everything is synced.",
    },
  },
  {
    id: "queue",
    name: "Busy inbox",
    summary: "Three at a time",
    icon: "i-tabler-stack-2",
    patch: () => ({
      position: "top-right",
      width: 320,
      gap: 6,
      order: "oldest",
      type: "info",
      title: "New message",
      description: "Tap to open the conversation.",
      maxVisible: 3,
      queue: true,
      duration: 3000,
    }),
    flow: {
      kind: "burst",
      titles: ["Anna", "Marek", "Lucia", "Tomáš", "Eva", "Peter"].map(
        (sender) => `New message from ${sender}`,
      ),
    },
  },
  {
    id: "duplicates",
    name: "Spam click",
    summary: "Repeats just bump",
    icon: "i-tabler-click",
    patch: () => ({
      position: "bottom-right",
      look: "terminal",
      width: 280,
      duration: 2500,
      type: "success",
      title: "Copied to clipboard",
      description: "",
      fallbackDescription: false,
      preventDuplicates: true,
    }),
    play(pg) {
      for (let i = 0; i < 4; i += 1) {
        setTimeout(() => pg.push(), i * 350);
      }
    },
  },
  {
    id: "chat",
    name: "Chat message",
    summary: "Timestamp, two actions",
    icon: "i-tabler-message-circle",
    patch: () => ({
      position: "top-left",
      look: "minimal",
      width: 380,
      type: "default",
      title: "Anna: Lunch at 12?",
      description: "Tap reply to answer.",
      showCreatedAt: true,
      createdAtFormat: "time",
      swipeToDismiss: true,
      swipeDirection: ["left"],
      enableButtons: true,
      buttons: [button("Reply"), button("Mute")],
    }),
  },
  {
    id: "mobile",
    name: "Mobile",
    summary: "Swipe down to close",
    icon: "i-tabler-device-mobile",
    patch: () => ({
      position: "bottom-center",
      look: "soft",
      offset: 24,
      width: 320,
      type: "success",
      title: "Added to cart",
      description: "Swipe down to close.",
      closeButton: false,
      swipeToDismiss: true,
      swipeDirection: ["down"],
    }),
  },
];

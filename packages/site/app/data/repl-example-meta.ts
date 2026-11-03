export type ReplExampleMeta = {
  title: string;
  description: string;
  height: number;
};

// Single source for examples rendered both on the live-examples page and
// inline in individual docs pages, so title/description/height cannot drift.
export const headlessExampleMeta: ReplExampleMeta = {
  title: "Headless rendering",
  description:
    "Trigger six different Toastflow workflows and render each toast through the ToastContainer slot.",
  height: 1200,
};

export const multiContainerExampleMeta: ReplExampleMeta = {
  title: "Multiple containers",
  description:
    "Route toasts between the default container and a named container, then dismiss each scope separately.",
  height: 1000,
};

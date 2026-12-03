export default defineAppConfig({
  icon: {
    // Docus hardcodes Lucide / Simple Icons in a few components; route them to
    // Tabler so the whole site uses one icon set.
    aliases: {
      "lucide-chevron-right": "tabler:chevron-right",
      "lucide-text-align-start": "tabler:align-left",
      "lucide-brain": "tabler:brain",
      "lucide-check": "tabler:check",
      "lucide-check-circle": "tabler:circle-check",
      "lucide-chevron-down": "tabler:chevron-down",
      "lucide-copy": "tabler:copy",
      "lucide-link": "tabler:link",
      "lucide-circle-check": "tabler:circle-check",
      "lucide-circle-x": "tabler:circle-x",
      "lucide-download": "tabler:download",
      "lucide-palette": "tabler:palette",
      "lucide-alert-circle": "tabler:alert-circle",
      "lucide-pen": "tabler:pencil",
      "lucide-sparkles": "tabler:sparkles",
      "lucide-book-open": "tabler:book",
      "lucide-box": "tabler:box",
      "lucide-cloud": "tabler:cloud",
      "lucide-code": "tabler:code",
      "lucide-file-text": "tabler:file-text",
      "lucide-history": "tabler:history",
      "lucide-layout-template": "tabler:template",
      "lucide-newspaper": "tabler:news",
      "lucide-rocket": "tabler:rocket",
      "lucide-search": "tabler:search",
      "lucide-smile": "tabler:mood-smile",
      "lucide-square-function": "tabler:math-function",
      "lucide-arrow-up": "tabler:arrow-up",
      "lucide-list-x": "tabler:playlist-x",
      "lucide-panel-right-close": "tabler:layout-sidebar-right-collapse",
      "lucide-message-circle-question": "tabler:message-question",
      "simple-icons-github": "tabler:brand-github",
    },
  },
  ui: {
    colors: {
      primary: "blue",
      neutral: "neutral",
    },
    // Docs content in the language of the home page: black code surfaces,
    // site radii and lines, heavier headings.
    prose: {
      pre: {
        slots: {
          root: "my-6",
          header:
            "border-[#1f1f23] bg-black rounded-t-(--site-radius-lg) px-5 text-[#a1a1aa]",
          filename: "text-[#d4d4d8] text-[13px]/6 font-medium",
          base: "border-[#1f1f23] !bg-black text-[#e4e4e7] rounded-(--site-radius-lg) px-5 py-4 text-[13px]/[1.7]",
          // Always visible, styled like the Show button next to it.
          copy: "lg:opacity-100 rounded-[6px] !bg-black ring-[#27272a] text-[#e4e4e7] hover:!bg-[#18181b]",
        },
      },
      codeGroup: {
        slots: {
          root: "my-6",
          list: "border-[#1f1f23] bg-black rounded-t-(--site-radius-lg) p-2",
          indicator: "bg-[#1c1c20] shadow-none rounded-[6px]",
          trigger:
            "text-[13px] font-semibold text-[#a1a1aa] data-[state=active]:text-white hover:bg-[#1c1c20]",
        },
      },
      // File tree + code: one black surface like the other code blocks.
      codeTree: {
        slots: {
          root: "my-6 border-[#1f1f23] rounded-(--site-radius-lg) bg-black overflow-hidden",
          list: "border-[#1f1f23]",
          listWithChildren: "border-[#1f1f23]",
        },
        variants: {
          active: {
            true: { link: "text-white before:bg-[#1c1c20]" },
            false: {
              link: "text-[#a1a1aa] hover:text-white hover:before:bg-[#1c1c20]/60",
            },
          },
        },
      },
      callout: {
        slots: {
          base: "rounded-(--site-radius) px-4 py-3.5",
        },
      },
      card: {
        slots: {
          base: "rounded-(--site-radius-lg) border-(--site-line) bg-(--site-raised) hover:border-(--site-line-strong)",
          title: "font-bold tracking-tight",
        },
      },
      h2: {
        slots: { base: "font-extrabold tracking-[-0.025em]" },
      },
      h3: {
        slots: { base: "font-bold tracking-[-0.015em]" },
      },
      code: {
        base: "rounded-[6px] text-[0.8125em] py-px leading-[1.45] align-baseline",
      },
    },
    contentSurround: {
      slots: {
        link: "rounded-(--site-radius-lg) border-(--site-line) hover:bg-(--site-surface) hover:border-(--site-line-strong)",
        linkLeading:
          "bg-(--site-surface) ring-(--site-line) group-hover:bg-(--site-surface) group-hover:ring-(--site-line-strong)",
        linkLeadingIcon: "group-hover:text-(--site-text)",
        linkTitle: "font-bold",
      },
    },
    contentNavigation: {
      slots: {
        trigger: "font-bold",
      },
    },
    // Same key caps as the studio shortcuts.
    kbd: {
      base: "rounded-[4px] border border-(--site-line-strong) border-b-2 font-mono font-medium !bg-transparent !text-(--site-muted) !ring-0",
    },
    // Search modal: studio field style, wider panel.
    contentSearchButton: {
      slots: {
        base: "rounded-(--site-radius-sm) bg-(--site-surface) ring ring-inset ring-(--site-line) hover:bg-(--site-surface) hover:ring-(--site-line-strong) text-(--site-muted)",
      },
    },
    contentSearch: {
      slots: {
        modal:
          "sm:max-w-2xl sm:h-[30rem] rounded-(--site-radius-lg) ring ring-(--site-line) shadow-2xl",
      },
    },
    commandPalette: {
      slots: {
        group: "p-2",
        label: "px-2 pt-2 pb-1 text-xs font-semibold text-(--site-faint)",
        item: "rounded-(--site-radius-sm) data-highlighted:before:bg-(--site-surface)",
        itemLabelBase: "text-(--site-text) font-semibold",
      },
    },
    // One icon set everywhere (Tabler), including Nuxt UI internals.
    icons: {
      arrowDown: "i-tabler-arrow-down",
      arrowLeft: "i-tabler-arrow-left",
      arrowRight: "i-tabler-arrow-right",
      arrowUp: "i-tabler-arrow-up",
      caution: "i-tabler-alert-circle",
      check: "i-tabler-check",
      chevronDoubleLeft: "i-tabler-chevrons-left",
      chevronDoubleRight: "i-tabler-chevrons-right",
      chevronDown: "i-tabler-chevron-down",
      chevronLeft: "i-tabler-chevron-left",
      chevronRight: "i-tabler-chevron-right",
      chevronUp: "i-tabler-chevron-up",
      close: "i-tabler-x",
      copy: "i-tabler-copy",
      copyCheck: "i-tabler-copy-check",
      dark: "i-tabler-moon",
      drag: "i-tabler-grip-vertical",
      edit: "i-tabler-pencil",
      ellipsis: "i-tabler-dots",
      error: "i-tabler-circle-x",
      external: "i-tabler-arrow-up-right",
      eye: "i-tabler-eye",
      eyeOff: "i-tabler-eye-off",
      file: "i-tabler-file",
      folder: "i-tabler-folder",
      folderOpen: "i-tabler-folder-open",
      hash: "i-tabler-hash",
      info: "i-tabler-info-circle",
      light: "i-tabler-sun",
      loading: "i-tabler-loader-2",
      menu: "i-tabler-menu-2",
      minus: "i-tabler-minus",
      panelClose: "i-tabler-layout-sidebar-left-collapse",
      panelOpen: "i-tabler-layout-sidebar-left-expand",
      plus: "i-tabler-plus",
      reload: "i-tabler-rotate",
      search: "i-tabler-search",
      star: "i-tabler-star",
      stop: "i-tabler-square",
      success: "i-tabler-circle-check",
      system: "i-tabler-device-desktop",
      tip: "i-tabler-bulb",
      trash: "i-tabler-trash",
      upload: "i-tabler-upload",
      warning: "i-tabler-alert-triangle",
    },
  },
  seo: {
    title: "Toastflow",
    titleTemplate: "%s | Toastflow",
    description:
      "Toastflow is an accessible, lightweight toast notification library for Vue 3, Nuxt, and headless apps with queue and theming control.",
    image: "/banner.png",
    imageAlt: "Toastflow toast notification playground preview",
    url: "https://www.toastflow.top",
    keywords:
      "vue toast, nuxt toast, toast notifications, toastflow, vue 3 notifications, nuxt module, headless toast renderer",
  },
  header: {
    title: "Toastflow",
    logo: {
      light: "/logo-light.svg",
      dark: "/logo-dark.svg",
      alt: "Toastflow",
      favicon: "/favicon.svg",
    },
  },
  toc: {
    title: "On this page",
    bottom: {
      title: "Resources",
      links: [
        {
          icon: "i-tabler-player-play",
          label: "Playground",
          to: "/",
          target: "_self",
        },
        {
          icon: "i-tabler-brand-github",
          label: "GitHub",
          to: "https://github.com/adrianjanocko/toastflow",
          target: "_blank",
        },
        {
          icon: "i-tabler-brand-npm",
          label: "toastflow-core",
          to: "https://www.npmjs.com/package/toastflow-core",
          target: "_blank",
        },
        {
          icon: "i-tabler-brand-vue",
          label: "vue-toastflow",
          to: "https://www.npmjs.com/package/vue-toastflow",
          target: "_blank",
        },
        {
          icon: "i-tabler-brand-nuxt",
          label: "nuxt-toastflow",
          to: "https://www.npmjs.com/package/nuxt-toastflow",
          target: "_blank",
        },
      ],
    },
  },
  github: {
    url: "https://github.com/adrianjanocko/toastflow",
    branch: "main",
    rootDir: "packages/site",
  },
  assistant: {
    floatingInput: true,
    explainWithAi: true,
    faqQuestions: [
      "How do I install Toastflow in Vue?",
      "How do I install Toastflow in Nuxt?",
      "Should I use toast or useToast()?",
      "How do I disable the default CSS?",
      "How do I import ToastContainer in Nuxt?",
      "How do I customize Toastflow styles?",
      "How do I build a headless renderer?",
    ],
    icons: {
      trigger: "i-tabler-sparkles",
      explain: "i-tabler-brain",
    },
  },
});

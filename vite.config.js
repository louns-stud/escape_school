import { resolve } from "node:path";
import { defineConfig } from "vite";

// Two entries: the game and the design system showcase.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        showcase: resolve(import.meta.dirname, "showcase.html"),
      },
    },
  },
});

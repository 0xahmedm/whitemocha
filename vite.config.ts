// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// The dev tooling stamps `data-tsd-source` on every JSX element. On three.js elements that
// makes React Three Fiber throw during hot reload, so remove it from the 3D files.
const stripSourceFromThreeJsx = {
  name: "strip-tsd-source-from-three-jsx",
  enforce: "pre" as const,
  transform(code: string, id: string) {
    if (!/\/src\/game\/(?!Editor|Hud)[A-Z]\w+\.tsx/.test(id)) return null;
    return { code: code.replace(/\sdata-tsd-source="[^"]*"/g, ""), map: null };
  },
};

export default defineConfig({
  vite: { plugins: [stripSourceFromThreeJsx] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

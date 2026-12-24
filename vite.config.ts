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

// Tells the loading screen which file to download and how big it is (see src/game/loadGame.ts).
const gameChunkUrl = {
  name: "game-chunk-url",
  generateBundle(_: unknown, bundle: Record<string, { type: string; code?: string }>) {
    const files = Object.entries(bundle);
    const game = files.find(([file]) => /\/Game-[\w-]+\.js$/.test(file));
    if (!game?.[1].code) return;
    const value = `${game[0]}|${Buffer.byteLength(game[1].code)}`;
    for (const [, chunk] of files) {
      if (chunk.code) chunk.code = chunk.code.replace("__GAME_CHUNK__", value);
    }
  },
};

// GitHub Pages and Vercel (which sets VERCEL=1) host the site as static files, so those builds
// skip the server bundle and write each route out as HTML. Other builds are unaffected.
// Only GitHub Pages serves it from a subfolder.
const isPages = process.env["GITHUB_PAGES"] === "true";
const isStatic = isPages || process.env["VERCEL"] === "1";

export default defineConfig({
  vite: {
    plugins: [stripSourceFromThreeJsx, gameChunkUrl],
    ...(isPages && { base: "/ShooterPortfolio/" }),
  },
  ...(isStatic && { nitro: false as const }),
  tanstackStart: {
    ...(isStatic && {
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
      pages: [{ path: "/" }, { path: "/cv" }],
    }),
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

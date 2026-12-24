import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { downloadWithProgress } from "@/game/loadGame";
import { Loading } from "@/game/Loading";

afterEach(() => vi.unstubAllGlobals());

describe("loading screen", () => {
  it("reports each piece of the download and never passes 100%", async () => {
    const body = new ReadableStream({
      start(controller) {
        for (const size of [25, 50, 40]) controller.enqueue(new Uint8Array(size));
        controller.close();
      },
    });
    vi.stubGlobal("fetch", () => Promise.resolve({ ok: true, body }));
    const seen: number[] = [];

    await downloadWithProgress("game.js", 100, (fraction) => seen.push(fraction));

    expect(seen).toEqual([0.25, 0.75, 1]);
  });

  it("shows a percentage only once progress is known", () => {
    expect(renderToStaticMarkup(<Loading />)).not.toContain("aria-valuenow");

    const html = renderToStaticMarkup(<Loading progress={0.42} />);
    expect(html).toContain('aria-valuenow="42"');
    expect(html).toContain("ducks.fbx 42%");
  });
});

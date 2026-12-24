/** Filled in at build time by the `game-chunk-url` plugin in vite.config.ts as "<file>|<bytes>". */
const GAME_CHUNK = "__GAME_CHUNK__";

/** Downloads a file into the browser cache, reporting how much of it has arrived (0 to 1). */
export async function downloadWithProgress(
  url: string,
  bytes: number,
  onProgress: (fraction: number) => void,
) {
  const response = await fetch(url);
  if (!response.ok || !response.body) return;
  const reader = response.body.getReader();
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    onProgress(Math.min(received / bytes, 1));
  }
}

/** import() can't report progress, so fetch the chunk first and import it from the cache. */
export async function loadGame(onProgress: (fraction: number) => void) {
  const [file, bytes] = GAME_CHUNK.split("|");
  if (file && bytes) {
    // If this fails, the import below retries and reports the real error.
    await downloadWithProgress(import.meta.env.BASE_URL + file, Number(bytes), onProgress).catch(
      () => undefined,
    );
  }
  return (await import("./Game")).Game;
}

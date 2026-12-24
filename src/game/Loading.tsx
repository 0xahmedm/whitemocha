import { useEffect, useState } from "react";

import { loadingJokes } from "./jokes";

const SECONDS_PER_JOKE = 4;

/** `progress` runs from 0 to 1, or is null while the size of the job is still unknown. */
export function Loading({ progress = null }: { progress?: number | null }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    // Counts from page load, so the clock is right even though this mounts after the HTML shows.
    const tick = () => setSeconds(Math.floor(performance.now() / 1000));
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, []);

  const percent = progress === null ? null : Math.round(progress * 100);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="game-loading">
      <div className="ld-window">
        <div className="ld-title">Hold on (busy for {clock})...</div>
        <div className="ld-body">
          <p className="ld-joke">
            {loadingJokes[Math.floor(seconds / SECONDS_PER_JOKE) % loadingJokes.length]}
          </p>
          <div
            className="ld-track"
            data-busy={percent === null}
            role="progressbar"
            aria-label="Loading the game"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent ?? undefined}
            style={{ "--p": progress ?? 0 } as React.CSSProperties}
          >
            <div className="ld-fill" />
            <svg className="ld-duck" viewBox="0 0 32 28" aria-hidden>
              <path
                d="M3 13c2 2 5 2 8 1 1-1 1-2 0-3a7 7 0 1 1 13 0c-1 2 0 3 1 5 2 6-3 11-11 11C6 27 1 21 3 13Z"
                fill="#ffcf24"
              />
              <path d="M24 7c3 0 5 1 7 2-2 2-5 3-8 2Z" fill="#f0761d" />
              <circle cx="20" cy="7" r="1.5" fill="#1d2026" />
              <path
                d="M8 18c3 3 7 3 10 0"
                fill="none"
                stroke="#c99a00"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="ld-foot">
            <span>Importing ducks.fbx{percent !== null && ` ${percent}%`}</span>
            <a href={`${import.meta.env.BASE_URL}cv`}>Skip to the plain CV</a>
          </div>
        </div>
      </div>
    </div>
  );
}

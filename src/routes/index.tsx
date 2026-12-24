import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";

import { Loading } from "@/game/Loading";
import { loadGame } from "@/game/loadGame";

export const Route = createFileRoute("/")({
  ssr: false,
  component: Index,
  // Also what the server puts in the HTML, so the loading screen shows before any script runs.
  pendingComponent: () => <Loading />,
});

function Index() {
  const [Game, setGame] = useState<ComponentType | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    loadGame(setProgress).then((component) => setGame(() => component), setError);
  }, []);

  if (error) throw error;
  return Game ? <Game /> : <Loading progress={progress} />;
}

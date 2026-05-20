"use client";

import { useEffect, useState } from "react";
import { fetchLeaderboard } from "./api";
import type { LeaderboardEntry } from "./types";

interface UseLeaderboardOptions {
  onError: (message: string) => void;
}

export function useLeaderboard({ onError }: UseLeaderboardOptions) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadLeaderboard = async () => {
      try {
        setLeaderboardLoading(true);
        const response = await fetchLeaderboard(controller.signal);
        setLeaderboard(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        const message = err instanceof Error ? err.message : "Failed to load leaderboard.";
        onError(message);
        setLeaderboard([]);
      } finally {
        if (!controller.signal.aborted) {
          setLeaderboardLoading(false);
        }
      }
    };

    void loadLeaderboard();

    return () => {
      controller.abort();
    };
  }, [onError]);

  return {
    leaderboard,
    leaderboardLoading,
  };
}

"use client";

import { useEffect, useState } from "react";
import { fetchGames } from "./api";
import { gameUuid, POWERUP_VISUALS } from "./config";
import type { GamePurchaseConfig, PowerupStoreItem } from "./types";

interface UseGameConfigOptions {
  onError: (message: string) => void;
}

const fallbackVisual = (code: string, title: string): Omit<PowerupStoreItem, "amount" | "gamePowerupId"> => ({
  id: code,
  code,
  icon: "/icons/WA.svg",
  title,
  color: "#77c9ff",
  desc: "Power-up details will be available soon.",
});

export function useGameConfig({ onError }: UseGameConfigOptions) {
  const [gameConfig, setGameConfig] = useState<GamePurchaseConfig | null>(null);
  const [gameConfigLoading, setGameConfigLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadGameConfig = async () => {
      try {
        setGameConfigLoading(true);
        const response = await fetchGames(controller.signal);
        const matchedGame =
          response.data?.find((game) => game.game_uuid === gameUuid) ?? response.data?.[0];

        if (!matchedGame) {
          throw new Error("Game config not found.");
        }

        const powerups = matchedGame.powerups
          .filter((powerup) => powerup.is_active)
          .map<PowerupStoreItem>((powerup) => {
            const visuals = POWERUP_VISUALS[powerup.powerup_code] ?? fallbackVisual(powerup.powerup_code, powerup.powerup_name);
            return {
              ...visuals,
              id: powerup.powerup_code,
              code: powerup.powerup_code,
              gamePowerupId: powerup.game_powerup_id,
              title: powerup.powerup_name,
              amount: powerup.price,
            };
          });

        setGameConfig({
          gameId: matchedGame.game_id,
          gameUuid: matchedGame.game_uuid,
          name: matchedGame.name,
          code: matchedGame.code,
          entryFee: matchedGame.entry_fee,
          coinType: matchedGame.coin_type,
          powerups,
        });
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        const message = err instanceof Error ? err.message : "Failed to load game config.";
        onError(message);
        setGameConfig(null);
      } finally {
        if (!controller.signal.aborted) {
          setGameConfigLoading(false);
        }
      }
    };

    void loadGameConfig();

    return () => {
      controller.abort();
    };
  }, [onError]);

  return {
    gameConfig,
    gameConfigLoading,
  };
}

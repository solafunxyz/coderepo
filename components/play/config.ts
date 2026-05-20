import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import type { PowerupStoreItem } from "./types";

const trim = (value: string | undefined): string => value?.trim() ?? "";

const normalizeUrl = (value: string | undefined): string =>
  trim(value).replace(/\/+$/, "");

export const apiBaseUrl =
  normalizeUrl(process.env.NEXT_PUBLIC_API_BASE_URL) ||
  normalizeUrl(process.env.NEXT_PUBLIC_BASE_API_URL) ||
  "https://api.savemypay.xyz";

export const gameUuid = trim(process.env.NEXT_PUBLIC_GAME_UUID);
export const tokenMintAddress = trim(process.env.NEXT_PUBLIC_TOKEN_MINT_ADDRESS);
export const gameOwnerWalletAddress = trim(process.env.NEXT_PUBLIC_TREASURY_WALLET);

export const GAME_WIDTH = 1440;
export const GAME_HEIGHT = 810;
export const SESSION_KEY = "sola_auth_session";
export const MIN_SOL_FEE_BUFFER_LAMPORTS = 0.003 * LAMPORTS_PER_SOL;

export const POWERUP_VISUALS: Record<string, Omit<PowerupStoreItem, "amount">> = {
  whale_alert: {
    id: "whale_alert",
    code: "whale_alert",
    gamePowerupId: 0,
    icon: "/icons/WA.svg",
    title: "WHALE ALERT",
    color: "#77c9ff",
    desc: "Attracts nearby coins for faster collection.",
  },
  alpha_laser: {
    id: "alpha_laser",
    code: "alpha_laser",
    gamePowerupId: 0,
    icon: "/icons/AL.svg",
    title: "ALPHA LASER",
    color: "#ff7d7d",
    desc: "Neutralizes incoming red market candles.",
  },
  bull_run: {
    id: "bull_run",
    code: "bull_run",
    gamePowerupId: 0,
    icon: "/icons/BR.svg",
    title: "BULL RUN",
    color: "#81ffb0",
    desc: "Doubles value of coins collected during rally.",
  },
};

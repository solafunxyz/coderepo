import { apiBaseUrl, gameUuid } from "./config";
import type {
  GameSessionStartResponse,
  GamesResponse,
  LeaderboardResponse,
  ProfileResponse,
  RegisterResponse,
  ValidateTransactionRequest,
  ValidateTransactionResponse,
} from "./types";

const registerUrl = apiBaseUrl ? `${apiBaseUrl}/api/v1/game/register` : "";
const leaderboardUrl = apiBaseUrl ? `${apiBaseUrl}/api/v1/game/leaderboard` : "";
const gamesUrl = apiBaseUrl ? `${apiBaseUrl}/api/v1/game/games` : "";
const validateTransactionUrl = apiBaseUrl ? `${apiBaseUrl}/api/v1/game/transactions/validate` : "";
const profileUrl = apiBaseUrl ? `${apiBaseUrl}/api/v1/game/users/profile` : "";
const startSessionUrl = apiBaseUrl ? `${apiBaseUrl}/api/v1/game/session/start` : "";

interface RegisterGameUserParams {
  message: string;
  signal?: AbortSignal;
  signature: string;
  walletId: string;
}

export async function registerGameUser({
  message,
  signal,
  signature,
  walletId,
}: RegisterGameUserParams): Promise<RegisterResponse> {
  const res = await fetch(registerUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      wallet_id: walletId,
      message,
      signature,
    }),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Login failed: ${res.status}`);
  }

  return (await res.json()) as RegisterResponse;
}

export async function fetchLeaderboard(signal?: AbortSignal): Promise<LeaderboardResponse> {
  const res = await fetch(leaderboardUrl, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true"
    },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Leaderboard fetch failed: ${res.status}`);
  }

  return (await res.json()) as LeaderboardResponse;
}

export async function fetchGames(signal?: AbortSignal): Promise<GamesResponse> {
  if (!gameUuid) {
    throw new Error("NEXT_PUBLIC_GAME_UUID is not configured.");
  }

  const params = new URLSearchParams({ game_uuid: gameUuid });
  const res = await fetch(`${gamesUrl}?${params.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Game config fetch failed: ${res.status}`);
  }

  return (await res.json()) as GamesResponse;
}

export async function validateGameTransaction(
  body: ValidateTransactionRequest,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ValidateTransactionResponse> {
  const res = await fetch(validateTransactionUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "ngrok-skip-browser-warning": "true",
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Transaction validation failed: ${res.status}`);
  }

  return (await res.json()) as ValidateTransactionResponse;
}

export async function fetchGameUserProfile(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ProfileResponse> {
  const res = await fetch(profileUrl, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "ngrok-skip-browser-warning": "true",
    },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Profile fetch failed: ${res.status}`);
  }

  return (await res.json()) as ProfileResponse;
}

export async function startGameSession(
  walletId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<GameSessionStartResponse> {
  const res = await fetch(startSessionUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "ngrok-skip-browser-warning": "true",
    },
    body: JSON.stringify({
      wallet_id: walletId,
    }),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Game session start failed: ${res.status}`);
  }

  return (await res.json()) as GameSessionStartResponse;
}

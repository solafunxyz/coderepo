"use client";

import type { GameSessionStartData } from "./types";

export const UNITY_BRIDGE_VERSION = "1.0";
export const UNITY_BRIDGE_OBJECT = "WebBridge";
export const UNITY_SESSION_START_METHOD = "OnSessionStart";

export type UnityBridgeEvent =
  | "SESSION_VALIDATE_FAILED"
  | "GAME_OVER_NEW_SESSION"
  | "RESPAWN_REQUESTED";

export interface UnityBridgeMessage<TPayload = Record<string, unknown>> {
  event: UnityBridgeEvent;
  version: string;
  request_id?: string;
  payload?: TPayload;
}

export interface SessionContinueFailedPayload {
  code?: string;
  force_login?: boolean;
  message?: string;
}

export interface GameOverNewSessionPayload {
  message?: string;
  score_submitted?: boolean;
}

export interface RespawnRequestedPayload {
  reason?: string;
}

export interface ReactUnityBridgeApi {
  postMessage: (raw: string | Record<string, unknown>) => void;
}

const parseRawMessage = (raw: string | Record<string, unknown>): Record<string, unknown> | null => {
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }

  return raw;
};

export const parseUnityBridgeMessage = (raw: string | Record<string, unknown>): UnityBridgeMessage | null => {
  const data = parseRawMessage(raw);
  if (!data) return null;

  const event = data.event;
  const version = data.version;
  if (
    event !== "SESSION_VALIDATE_FAILED" &&
    event !== "GAME_OVER_NEW_SESSION" &&
    event !== "RESPAWN_REQUESTED"
  ) {
    return null;
  }

  if (typeof version !== "string") {
    return null;
  }

  return {
    event,
    version,
    request_id: typeof data.request_id === "string" ? data.request_id : undefined,
    payload: typeof data.payload === "object" && data.payload !== null
      ? (data.payload as Record<string, unknown>)
      : undefined,
  };
};

export const createSessionStartPayload = (
  session: GameSessionStartData,
): Record<string, unknown> => ({
  event: "SESSION_START_READY",
  version: UNITY_BRIDGE_VERSION,
  payload: session,
});

export const installReactUnityBridge = (
  onMessage: (message: UnityBridgeMessage) => void,
): (() => void) => {
  const api: ReactUnityBridgeApi = {
    postMessage: (raw) => {
      const message = parseUnityBridgeMessage(raw);
      if (!message) {
        return;
      }
      onMessage(message);
    },
  };

  window.ReactUnityBridge = api;

  return () => {
    if (window.ReactUnityBridge === api) {
      delete window.ReactUnityBridge;
    }
  };
};

declare global {
  interface Window {
    ReactUnityBridge?: ReactUnityBridgeApi;
  }
}


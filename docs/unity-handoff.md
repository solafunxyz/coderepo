# Unity + Frontend Handoff

## 1) Unity C# (`WebBridge.cs`)
<!-- Place in Unity project scripts folder, e.g. Assets/Scripts/Bridge/WebBridge.cs -->

```csharp
using System;
using System.Collections;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;
using System.Runtime.InteropServices;

[Serializable]
public class SessionStartEnvelope {
    public string eventName; // mapped from "event"
    public string version;
    public SessionStartPayload payload;
}

[Serializable]
public class SessionStartPayload {
    public string session_id;
    public string access_token;
    public string token_type;
    public int access_token_expires_in;
    public string role;
    public string user_id;
    public string wallet_id;
    public bool is_new_user;
}

[Serializable]
public class SessionValidateRequest {
    public string session_id;
}

[Serializable]
public class SessionValidateResponse {
    public bool success;
    public string message;
}

[Serializable]
public class SessionValidateFailedPayload {
    public string code;
    public bool force_login;
    public string message;
}

[Serializable]
public class GameOverNewSessionPayload {
    public bool score_submitted;
    public string message;
}

[Serializable]
public class RespawnRequestedPayload {
    public string reason;
}

public class WebBridge : MonoBehaviour {
    [SerializeField] private string apiBaseUrl = "https://api.savemypay.xyz";

    private SessionStartPayload session;

    // React -> Unity entrypoint: WebBridge.OnSessionStart(json)
    public void OnSessionStart(string json) {
        try {
            string normalized = json.Replace("\"event\":", "\"eventName\":");
            SessionStartEnvelope envelope = JsonUtility.FromJson<SessionStartEnvelope>(normalized);
            session = envelope.payload;
            Debug.Log("Session payload received from React");
        } catch (Exception ex) {
            Debug.LogError("OnSessionStart parse failed: " + ex.Message);
        }
    }

    // Hook this to Unity Play button
    public void OnPlayButtonClicked() {
        if (session == null || string.IsNullOrEmpty(session.session_id) || string.IsNullOrEmpty(session.access_token)) {
            EmitToReact("SESSION_VALIDATE_FAILED", JsonUtility.ToJson(new SessionValidateFailedPayload {
                code = "missing_session",
                force_login = true,
                message = "Session not initialized."
            }));
            return;
        }

        StartCoroutine(CallSessionValidate());
    }

    private IEnumerator CallSessionValidate() {
        SessionValidateRequest reqBody = new SessionValidateRequest {
            session_id = session.session_id,
        };

        string bodyJson = JsonUtility.ToJson(reqBody);
        UnityWebRequest req = new UnityWebRequest(apiBaseUrl + "/api/v1/game/session/validate", "POST");
        byte[] bodyRaw = Encoding.UTF8.GetBytes(bodyJson);

        req.uploadHandler = new UploadHandlerRaw(bodyRaw);
        req.downloadHandler = new DownloadHandlerBuffer();
        req.SetRequestHeader("Content-Type", "application/json");
        req.SetRequestHeader("Authorization", "Bearer " + session.access_token);

        yield return req.SendWebRequest();

        if (req.result != UnityWebRequest.Result.Success) {
            EmitToReact("SESSION_VALIDATE_FAILED", JsonUtility.ToJson(new SessionValidateFailedPayload {
                code = "network_error",
                force_login = false,
                message = "Session validate failed."
            }));
            yield break;
        }

        string responseText = req.downloadHandler.text;
        if (!responseText.Contains("\"success\":true") && !responseText.Contains("\"success\": true")) {
            EmitToReact("SESSION_VALIDATE_FAILED", JsonUtility.ToJson(new SessionValidateFailedPayload {
                code = "session_invalid",
                force_login = true,
                message = "Session validation failed."
            }));
            yield break;
        }

        StartGameplay();
    }

    private void StartGameplay() {
        Debug.Log("Gameplay started");
        // your gameplay start code
    }

    // Call after Unity successfully submits /api/v1/game/score on "New Session"
    public void NotifyNewSessionCompleted() {
        EmitToReact("GAME_OVER_NEW_SESSION", JsonUtility.ToJson(new GameOverNewSessionPayload {
            score_submitted = true,
            message = "Score submitted"
        }));
    }

    // Call on Respawn button click
    public void NotifyRespawnRequested() {
        EmitToReact("RESPAWN_REQUESTED", JsonUtility.ToJson(new RespawnRequestedPayload {
            reason = "player_clicked_respawn"
        }));
    }

    private void EmitToReact(string eventName, string payloadJson) {
#if UNITY_WEBGL && !UNITY_EDITOR
        string message =
            "{"
            + "\"event\":\"" + eventName + "\","
            + "\"version\":\"1.0\","
            + "\"request_id\":\"" + Guid.NewGuid().ToString("N") + "\","
            + "\"payload\":" + payloadJson
            + "}";

        ReactBridgePostMessage(message);
#endif
    }

    [DllImport("__Internal")]
    private static extern void ReactBridgePostMessage(string json);
}
```

## 2) Unity WebGL Plugin (`ReactBridge.jslib`)
<!-- Place in Unity WebGL plugins folder, e.g. Assets/Plugins/WebGL/ReactBridge.jslib -->

```javascript
mergeInto(LibraryManager.library, {
  ReactBridgePostMessage: function (ptr) {
    try {
      var json = UTF8ToString(ptr);
      if (window.ReactUnityBridge && typeof window.ReactUnityBridge.postMessage === "function") {
        window.ReactUnityBridge.postMessage(json);
      }
    } catch (e) {
      console.error("ReactBridgePostMessage failed", e);
    }
  }
});
```

## 3) Frontend Bridge File (`components/play/unityBridge.ts`)
```ts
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
  ) return null;

  if (typeof version !== "string") return null;

  return {
    event,
    version,
    request_id: typeof data.request_id === "string" ? data.request_id : undefined,
    payload: typeof data.payload === "object" && data.payload !== null
      ? (data.payload as Record<string, unknown>)
      : undefined,
  };
};

export const createSessionStartPayload = (session: GameSessionStartData): Record<string, unknown> => ({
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
      if (!message) return;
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
```

## 4) Frontend Integration Snippet (`GamePageClient.tsx`)
```ts
import {
  createSessionStartPayload,
  installReactUnityBridge,
  UNITY_BRIDGE_OBJECT,
  UNITY_SESSION_START_METHOD,
} from "@/components/play/unityBridge";

const [gameSessionData, setGameSessionData] = useState<GameSessionStartData | null>(null);
const lastSentUnitySessionIdRef = useRef<string | null>(null);

useEffect(() => {
  const cleanup = installReactUnityBridge((message) => {
    if (message.event === "SESSION_VALIDATE_FAILED") {
      const payload = message.payload as { force_login?: boolean; message?: string } | undefined;
      const errorMessage = payload?.message || "Session validation failed. Please purchase or sign in again.";
      setHasGameAccess(false);
      setGameSessionData(null);
      lastSentUnitySessionIdRef.current = null;

      if (payload?.force_login) {
        clearAuthState(errorMessage);
        return;
      }
      setError(errorMessage);
      return;
    }

    if (message.event === "GAME_OVER_NEW_SESSION") {
      setHasGameAccess(false);
      setGameSessionData(null);
      lastSentUnitySessionIdRef.current = null;
      return;
    }

    if (message.event === "RESPAWN_REQUESTED") {
      setError("Respawn flow is not configured yet.");
    }
  });

  return cleanup;
}, [clearAuthState, setError]);

useEffect(() => {
  if (!unityLoaded || !hasGameAccess || !gameSessionData) return;

  const currentSessionId = gameSessionData.session_id ?? null;
  if (!currentSessionId) return;
  if (lastSentUnitySessionIdRef.current === currentSessionId) return;

  const payload = JSON.stringify(createSessionStartPayload(gameSessionData));
  const sent = sendUnityMessage(UNITY_BRIDGE_OBJECT, UNITY_SESSION_START_METHOD, payload);

  if (sent) {
    lastSentUnitySessionIdRef.current = currentSessionId;
  } else {
    setError("Unable to deliver session payload to Unity bridge.");
  }
}, [gameSessionData, hasGameAccess, sendUnityMessage, setError, unityLoaded]);

// after /api/v1/game/session/start success
const sessionResponse = await startGameSession(payerAddress, authToken);
if (!sessionResponse.success) throw new Error(sessionResponse.message || "Unable to start game session.");
const sessionData = sessionResponse.data?.[0] ?? null;
if (!sessionData) throw new Error("Game session payload is missing.");
setGameSessionData(sessionData);
lastSentUnitySessionIdRef.current = null;
setHasGameAccess(true);
```

## 5) Event Names (Must Match Exactly)
- `SESSION_VALIDATE_FAILED`
- `GAME_OVER_NEW_SESSION`
- `RESPAWN_REQUESTED`

## 6) Unity Receiver (Must Match Exactly)
- GameObject: `WebBridge`
- Method: `OnSessionStart`

## 7) Unity Developer Checklist (Must Follow)

1. Exact naming (case-sensitive)
- GameObject name: `WebBridge`
- Receiver method: `OnSessionStart(string json)`
- Event names back to React:
  - `SESSION_VALIDATE_FAILED`
  - `GAME_OVER_NEW_SESSION`
  - `RESPAWN_REQUESTED`

2. File placement
- `WebBridge.cs` -> `Assets/Scripts/Bridge/WebBridge.cs`
- `ReactBridge.jslib` -> `Assets/Plugins/WebGL/ReactBridge.jslib`

3. Build target
- Must build Unity for **WebGL** (`.jslib` interop works only in WebGL).

4. API auth requirements
- For Unity-owned APIs, send:
  - `Authorization: Bearer <access_token from SESSION_START_READY payload>`
- APIs:
  - `POST /api/v1/game/session/validate`
  - `POST /api/v1/game/score`

5. Security
- Do not print/access token in production logs.
- Keep session payload in runtime memory only.

6. UI control responsibility
- Unity should not try to force web navigation directly.
- Unity sends bridge events; React handles PurchaseGate/login transitions.

7. Message contract
- Unity -> React message must include:
  - `event`
  - `version: "1.0"`
  - `payload` as JSON object
- Avoid sending plain text payloads.

8. Quick validation before handoff complete
- Unity receives `OnSessionStart` after purchase + session start success.
- Unity Play button calls `/api/v1/game/session/validate`.
- On validate failure Unity emits `SESSION_VALIDATE_FAILED`.
- On game over new session (after score submit) Unity emits `GAME_OVER_NEW_SESSION`.
- React exits Unity screen and returns to PurchaseGate when those events are emitted.

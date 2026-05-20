# Unity-React Bridge Handbook (Production)

## 1) Purpose
This document defines the exact contract between React (web app) and Unity (WebGL game) to avoid integration mismatch.

It includes:
- ownership of each API call
- message/event schema
- React -> Unity payload contract
- Unity -> React event contract
- Unity-side sample implementation (C#)
- sequencing rules and error handling

## 2) Versioning
- Bridge version: `1.0`
- Date: `2026-05-13`

Always include `version: "1.0"` in Unity -> React messages.

## 3) Ownership Matrix

### React owns
- Wallet connect/sign-in
- On-chain purchase transaction
- `POST /api/v1/game/transactions/validate`
- `POST /api/v1/game/session/start`
- Opening/closing Unity screen (via `hasGameAccess`)

### Unity owns
- Play button click logic
- `POST /api/v1/game/session/validate`
- Gameplay runtime
- Game over controls
- `POST /api/v1/game/score` for New Session
- Sending bridge events back to React

## 4) Transport Contract

### React -> Unity
- Unity GameObject name: `WebBridge`
- Unity method name: `OnSessionStart`
- Payload type: JSON string

React sends this only after:
1. purchase tx confirmed
2. validate API success
3. session/start API success
4. Unity loaded

### Unity -> React
Unity calls this browser global function:
- `window.ReactUnityBridge.postMessage(raw)`

`raw` can be:
- JSON string
- plain JS object

## 5) Message Schema (Unity -> React)

```json
{
  "event": "SESSION_VALIDATE_FAILED | GAME_OVER_NEW_SESSION | RESPAWN_REQUESTED",
  "version": "1.0",
  "request_id": "optional-trace-id",
  "payload": {}
}
```

## 6) React -> Unity Payload (Session Start)

Unity receives this in `WebBridge.OnSessionStart(string json)`:

```json
{
  "event": "SESSION_START_READY",
  "version": "1.0",
  "payload": {
    "session_id": "string",
    "access_token": "string",
    "token_type": "string",
    "access_token_expires_in": 0,
    "role": "string",
    "user_id": "string",
    "wallet_id": "string",
    "is_new_user": true
  }
}
```

### Required Unity behavior
- Parse and store payload in memory.
- Do not auto-start game yet.
- On Play button click, call `/api/v1/game/session/validate`.

## 7) Unity API Responsibilities

## 7.1 Session Validate API (Unity)
Endpoint:
- `POST /api/v1/game/session/validate`

Headers:
- `Content-Type: application/json`
- `Authorization: Bearer <access_token from session_start>`

Payload:
```json
{
  "session_id": "string"
}
```

Success response:
```json
{
  "success": true,
  "message": "string",
  "data": [
    {
      "valid": true,
      "session_id": "string",
      "user_id": "string",
      "wallet_id": "string",
      "expires_at": "2026-05-13T11:17:46.590Z",
      "is_active": true
    }
  ]
}
```

Failure handling in Unity:
- Show in-game error.
- Send Unity -> React event `SESSION_VALIDATE_FAILED`.

Recommended payload:
```json
{
  "code": "session_expired",
  "force_login": true,
  "message": "Session expired. Please sign in again."
}
```

## 7.2 Game Score API (Unity)
Endpoint:
- `POST /api/v1/game/score`

Headers:
- `Content-Type: application/json`
- `Authorization: Bearer <access_token from session_start>`

Payload:
```json
{
  "game_uuid": "string",
  "final_pnl": 0,
  "yield_value": 0,
  "peak_vol": 0,
  "block_no": 0,
  "end_position": "string"
}
```

When player clicks New Session:
1. Unity calls `/game/score`
2. Unity sends `GAME_OVER_NEW_SESSION` to React
3. React returns to PurchaseGate screen

## 8) Unity -> React Events and Expected React Action

### Event: `SESSION_VALIDATE_FAILED`
React action:
- `hasGameAccess = false`
- if `payload.force_login === true`: clear auth and force login
- else show error and land on PurchaseGate

### Event: `GAME_OVER_NEW_SESSION`
React action:
- `hasGameAccess = false`
- return to PurchaseGate

### Event: `RESPAWN_REQUESTED`
Current behavior:
- React shows placeholder error: respawn flow not configured yet

Future recommended behavior:
- Unity sends event
- React performs wallet tx + validate + session refresh
- React re-sends `SESSION_START_READY` to Unity

## 9) Unity C# (`WebBridge.cs`)
<!-- Place in Unity project scripts folder, e.g. Assets/Scripts/Bridge/WebBridge.cs -->

Use this as baseline in Unity WebGL build.

```csharp
using System;
using System.Collections;
using System.Text;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Networking;

[Serializable]
public class SessionStartEnvelope {
    public string eventName;   // map from JSON "event"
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

    // React -> Unity entrypoint (must match React contract)
    public void OnSessionStart(string json) {
        try {
            // If needed, preprocess key "event" -> "eventName" before FromJson.
            var normalized = json.Replace("\"event\":", "\"eventName\":");
            var envelope = JsonUtility.FromJson<SessionStartEnvelope>(normalized);
            session = envelope.payload;
            Debug.Log("Session payload received from React.");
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
        var reqBody = new SessionValidateRequest {
            session_id = session.session_id,
        };

        var bodyJson = JsonUtility.ToJson(reqBody);
        var req = new UnityWebRequest(apiBaseUrl + "/api/v1/game/session/validate", "POST");
        var bodyRaw = Encoding.UTF8.GetBytes(bodyJson);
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

        var response = JsonUtility.FromJson<SessionValidateResponse>(req.downloadHandler.text);
        if (response == null || !response.success) {
            EmitToReact("SESSION_VALIDATE_FAILED", JsonUtility.ToJson(new SessionValidateFailedPayload {
                code = "session_invalid",
                force_login = true,
                message = "Session validation failed."
            }));
            yield break;
        }

        // session validate success -> start gameplay.
        StartGameplay();
    }

    private void StartGameplay() {
        Debug.Log("Gameplay started");
        // your gameplay start logic
    }

    // Hook to game over "New Session" button after /game/score call
    public void NotifyNewSessionCompleted() {
        EmitToReact("GAME_OVER_NEW_SESSION", JsonUtility.ToJson(new GameOverNewSessionPayload {
            score_submitted = true,
            message = "Score submitted"
        }));
    }

    // Hook to game over "Respawn" button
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

Note:
- Keep exact event names as defined in this spec.

## 10) Unity WebGL Plugin (`ReactBridge.jslib`)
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

## 11) Frontend Bridge File (`components/play/unityBridge.ts`)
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

## 12) Frontend Integration Snippet (`GamePageClient.tsx`)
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

## 13) Event Names (Must Match Exactly)
- `SESSION_VALIDATE_FAILED`
- `GAME_OVER_NEW_SESSION`
- `RESPAWN_REQUESTED`

## 14) Unity Receiver (Must Match Exactly)
- GameObject: `WebBridge`
- Method: `OnSessionStart`

## 15) React Runtime Rules
- React sends session payload to Unity once per `session_id`.
- On `SESSION_VALIDATE_FAILED` or `GAME_OVER_NEW_SESSION`, React exits Unity and returns to purchase flow.
- Unknown/malformed Unity messages are ignored safely.

## 16) Production Checklist
- [ ] Unity has GameObject `WebBridge` in active scene.
- [ ] Unity class exposes method `OnSessionStart(string json)`.
- [ ] Unity uses `Authorization: Bearer <session access_token>` for validate/score APIs.
- [ ] Unity emits only supported event names.
- [ ] Unity includes `version: "1.0"`.
- [ ] React and Unity agree on same `game_uuid` source.
- [ ] No tokens logged in production builds.

## 17) Supported Events Summary
- `SESSION_VALIDATE_FAILED`
- `GAME_OVER_NEW_SESSION`
- `RESPAWN_REQUESTED`

## 18) React -> Unity Method Summary
- `WebBridge.OnSessionStart(<json string>)`


## 19) Unity Developer Checklist (Must Follow)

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

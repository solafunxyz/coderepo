"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { GAME_HEIGHT, GAME_WIDTH } from "./config";
import type { UnityInstance } from "./types";

declare global {
  interface Window {
    createUnityInstance?: (
      canvas: HTMLCanvasElement,
      config: {
        dataUrl: string;
        frameworkUrl: string;
        codeUrl: string;
        streamingAssetsUrl?: string;
        companyName?: string;
        productName?: string;
        productVersion?: string;
      },
      onProgress?: (progress: number) => void,
    ) => Promise<UnityInstance>;
  }
}

interface UseUnityLaunchOptions {
  enabled: boolean;
  onError: (message: string) => void;
}

interface UseUnityLaunchResult {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  fullscreenHostRef: RefObject<HTMLDivElement | null>;
  gameHeight: number;
  gameWidth: number;
  isFullscreen: boolean;
  sendUnityMessage: (gameObjectName: string, methodName: string, payload?: string | number) => boolean;
  toggleFullscreen: () => Promise<void>;
  unityContainerRef: RefObject<HTMLDivElement | null>;
  unityLoaded: boolean;
  unityProgress: number;
}

export function useUnityLaunch({ enabled, onError }: UseUnityLaunchOptions): UseUnityLaunchResult {
  const [unityLoaded, setUnityLoaded] = useState(false);
  const [unityProgress, setUnityProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const unityRef = useRef<UnityInstance | null>(null);
  const fullscreenHostRef = useRef<HTMLDivElement | null>(null);
  const unityContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let isMounted = true;

    const loadUnity = async () => {
      try {
        onError("");

        if (!canvasRef.current) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
        if (!canvasRef.current || !isMounted) {
          return;
        }

        if (!window.createUnityInstance) {
          await new Promise<void>((resolve, reject) => {
            const existingScript = document.querySelector<HTMLScriptElement>(
              'script[data-unity-loader="sola-webgl"]',
            );

            const onResolve = () => resolve();
            const onReject = () => reject(new Error("Failed to load Unity loader script."));

            if (existingScript) {
              existingScript.addEventListener("load", onResolve, { once: true });
              existingScript.addEventListener("error", onReject, { once: true });
              return;
            }

            const script = document.createElement("script");
            script.src = "/WebGL/Build/WebBuild.loader.js";
            script.async = true;
            script.dataset.unityLoader = "sola-webgl";
            script.onload = onResolve;
            script.onerror = onReject;
            document.body.appendChild(script);
          });
        }

        if (!window.createUnityInstance || !canvasRef.current || !isMounted) {
          return;
        }

        const instance = await window.createUnityInstance(
          canvasRef.current,
          {
            dataUrl: "/WebGL/Build/WebBuild.data",
            frameworkUrl: "/WebGL/Build/WebBuild.framework.js",
            codeUrl: "/WebGL/Build/WebBuild.wasm",
            streamingAssetsUrl: "/WebGL/StreamingAssets",
            companyName: "SOLA",
            productName: "SOLA Game",
            productVersion: "1.0",
          },
          (progress) => {
            if (isMounted) {
              setUnityProgress(Math.round(progress * 100));
            }
          },
        );

        if (!isMounted) {
          await instance.Quit?.();
          return;
        }

        unityRef.current = instance;
        setUnityLoaded(true);
      } catch (err) {
        if (err instanceof Error) {
          onError(err.message);
        } else {
          onError("Failed to initialize Unity game.");
        }
      }
    };

    loadUnity();

    return () => {
      isMounted = false;
      const instance = unityRef.current;
      unityRef.current = null;
      if (instance?.Quit) {
        instance.Quit().catch(() => undefined);
      }
      setUnityLoaded(false);
      setUnityProgress(0);
    };
  }, [enabled, onError]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!enabled || !canvasRef.current || !unityContainerRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const container = unityContainerRef.current;

    const syncCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = Math.max(1, Math.floor(container.clientWidth * dpr));
      const height = Math.max(1, Math.floor(container.clientHeight * dpr));

      if (canvas.width !== width) {
        canvas.width = width;
      }
      if (canvas.height !== height) {
        canvas.height = height;
      }

      canvas.style.width = "100%";
      canvas.style.height = "100%";
    };

    syncCanvasSize();

    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(container);
    window.addEventListener("resize", syncCanvasSize);
    window.addEventListener("orientationchange", syncCanvasSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", syncCanvasSize);
      window.removeEventListener("orientationchange", syncCanvasSize);
    };
  }, [enabled, isFullscreen, unityLoaded]);

  const toggleFullscreen = async () => {
    const host = fullscreenHostRef.current;
    if (!host) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await host.requestFullscreen();
      }
    } catch {
      onError("Fullscreen is not available on this browser/device.");
    }
  };

  const sendUnityMessage = (
    gameObjectName: string,
    methodName: string,
    payload?: string | number,
  ): boolean => {
    const instance = unityRef.current;
    if (!instance || !instance.SendMessage) {
      return false;
    }

    try {
      instance.SendMessage(gameObjectName, methodName, payload);
      return true;
    } catch {
      return false;
    }
  };

  return {
    canvasRef,
    fullscreenHostRef,
    gameHeight: GAME_HEIGHT,
    gameWidth: GAME_WIDTH,
    isFullscreen,
    sendUnityMessage,
    toggleFullscreen,
    unityContainerRef,
    unityLoaded,
    unityProgress,
  };
}

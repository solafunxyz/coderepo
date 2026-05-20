"use client";

import { useCallback, useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import bs58 from "bs58";
import { registerGameUser } from "./api";
import { SESSION_KEY } from "./config";
import type { AuthSession, LoginState, WalletChain } from "./types";

const randomNonce = (len = 24): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};

const buildMessage = (address: string) => {
  const domain = window.location.host;
  const nonce = randomNonce();
  const issuedAt = new Date().toISOString();

  return [
    `${domain} wants you to sign in with your wallet`,
    "",
    "Sign this message to login.",
    "",
    `Address: ${address}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
  ].join("\n");
};

const getPhantomSigner = () =>
  window.solana as
    | {
        signMessage?: (message: Uint8Array, display?: string) => Promise<{ signature: Uint8Array }>;
      }
    | undefined;

const isAuthSessionExpired = (expiresAt?: number): boolean =>
  typeof expiresAt === "number" && Date.now() >= expiresAt;

export function usePlayAuthSession(isMobileDevice: boolean) {
  const { setVisible: setWalletModalVisible } = useWalletModal();
  const { publicKey, connect, signMessage, connected, wallet, disconnect } = useWallet();

  const [loggedIn, setLoggedIn] = useState(false);
  const [status, setStatus] = useState<LoginState>("idle");
  const [error, setError] = useState("");
  const [authAddress, setAuthAddress] = useState<string | null>(null);
  const [authChain, setAuthChain] = useState<WalletChain | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authExpiresAt, setAuthExpiresAt] = useState<number | null>(null);
  const [pendingAutoLogin, setPendingAutoLogin] = useState(false);

  const clearAuthState = useCallback((nextError = "") => {
    localStorage.removeItem(SESSION_KEY);
    setLoggedIn(false);
    setAuthAddress(null);
    setAuthChain(null);
    setAuthToken(null);
    setAuthExpiresAt(null);
    setPendingAutoLogin(false);
    setStatus("idle");
    setError(nextError);
  }, []);

  const resolveConnectedAddress = useCallback(async (): Promise<string> => {
    const getAddress = () =>
      publicKey?.toBase58() ??
      ((window.solana as { publicKey?: { toString: () => string } } | undefined)?.publicKey?.toString() ?? "");

    let address = getAddress();
    if (address) return address;

    for (let i = 0; i < 12; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      address = getAddress();
      if (address) return address;
    }

    throw new Error("Wallet not connected");
  }, [publicKey]);

  const resolveStableConnectedAddress = useCallback(async (): Promise<string> => {
    let previousAddress = "";

    for (let i = 0; i < 15; i += 1) {
      const currentAddress = await resolveConnectedAddress();
      if (currentAddress && currentAddress === previousAddress) {
        return currentAddress;
      }
      previousAddress = currentAddress;
      await new Promise((resolve) => setTimeout(resolve, 120));
    }

    return resolveConnectedAddress();
  }, [resolveConnectedAddress]);

  const resolveSigner = useCallback(async (): Promise<(message: Uint8Array) => Promise<Uint8Array>> => {
    for (let i = 0; i < 12; i += 1) {
      if (signMessage) {
        return async (message: Uint8Array) => signMessage(message);
      }

      const nativeSigner = getPhantomSigner()?.signMessage;
      if (nativeSigner) {
        return async (message: Uint8Array) => {
          const signed = await nativeSigner(message, "utf8");
          return signed.signature;
        };
      }

      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    throw new Error("Wallet does not support message signing");
  }, [signMessage]);

  const handleLogin = useCallback(async () => {
    try {
      setError("");
      setStatus("connecting");

      if (!connected) {
        if (!wallet) {
          setPendingAutoLogin(true);
          setStatus("idle");
          setWalletModalVisible(true);
          return;
        }
        await connect();
      }

      const address = await resolveStableConnectedAddress();
      const message = buildMessage(address);

      setStatus("signing");
      const encodedMessage = new TextEncoder().encode(message);
      const signer = await resolveSigner();
      const signed = await signer(encodedMessage);
      const signature = bs58.encode(signed);
      const signedAddress = await resolveStableConnectedAddress();

      if (signedAddress !== address) {
        throw new Error("Wallet changed during signing. Please sign in again.");
      }

      setStatus("authenticating");
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const data = await registerGameUser({
        walletId: address,
        message,
        signature,
        signal: controller.signal,
      }).finally(() => clearTimeout(timeoutId));
      if (!data.success) {
        throw new Error(data.message || "Invalid auth response");
      }

      const authData = data.data?.[0];
      if (!authData?.access_token) {
        throw new Error("Auth token missing in response.");
      }

      const expiresAt =
        typeof authData.access_token_expires_in === "number"
          ? Date.now() + authData.access_token_expires_in * 1000
          : undefined;

      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          address,
          chain: "solana",
          token: authData.access_token,
          tokenType: authData.token_type,
          expiresIn: authData.access_token_expires_in,
          expiresAt,
          role: authData.role,
          userId: authData.user_id,
        } satisfies AuthSession),
      );

      setAuthAddress(address);
      setAuthChain("solana");
      setAuthToken(authData.access_token);
      setAuthExpiresAt(expiresAt ?? null);
      setLoggedIn(true);
      setPendingAutoLogin(false);
      setStatus("idle");
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        setError("Request timed out. Try again.");
      } else if (err instanceof Error && err.name === "WalletNotSelectedError") {
        setPendingAutoLogin(true);
        setStatus("idle");
        setWalletModalVisible(true);
        return;
      } else if (
        (err as { code?: number })?.code === 4001 ||
        String((err as { message?: string })?.message ?? "").toLowerCase().includes("rejected")
      ) {
        setError("User rejected the request.");
      } else {
        setError(err instanceof Error ? err.message : "Login failed");
      }

      setPendingAutoLogin(false);
      setStatus("idle");
    }
  }, [connect, connected, resolveSigner, resolveStableConnectedAddress, setWalletModalVisible, wallet]);

  const handleDisconnect = useCallback(async () => {
    try {
      await disconnect();
    } catch {
      // no-op
    } finally {
      clearAuthState();
    }
  }, [clearAuthState, disconnect]);

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return;

    try {
      const session = JSON.parse(raw) as Partial<AuthSession>;
      if (session.address && session.chain && session.token && !isAuthSessionExpired(session.expiresAt)) {
        setLoggedIn(true);
        setAuthAddress(session.address);
        setAuthChain(session.chain);
        setAuthToken(session.token);
        setAuthExpiresAt(session.expiresAt ?? null);
      } else {
        clearAuthState();
      }
    } catch {
      clearAuthState();
    }
  }, [clearAuthState]);

  useEffect(() => {
    if (!loggedIn || !authExpiresAt) {
      return;
    }

    if (isAuthSessionExpired(authExpiresAt)) {
      clearAuthState("Session expired. Please sign in again.");
      return;
    }

    const timeoutMs = Math.max(0, authExpiresAt - Date.now());
    const timeoutId = window.setTimeout(() => {
      clearAuthState("Session expired. Please sign in again.");
    }, timeoutMs);

    return () => window.clearTimeout(timeoutId);
  }, [authExpiresAt, clearAuthState, loggedIn]);

  useEffect(() => {
    if (!loggedIn || !authAddress || !connected || !publicKey) {
      return;
    }

    if (publicKey.toBase58() !== authAddress) {
      clearAuthState("Wallet changed. Please sign in again.");
    }
  }, [authAddress, clearAuthState, connected, loggedIn, publicKey]);

  useEffect(() => {
    if (!pendingAutoLogin || loggedIn || isMobileDevice || status !== "idle" || !wallet) {
      return;
    }

    void handleLogin();
  }, [handleLogin, isMobileDevice, loggedIn, pendingAutoLogin, status, wallet]);

  return {
    authAddress,
    authChain,
    authToken,
    clearAuthState,
    connected,
    error,
    handleDisconnect,
    handleLogin,
    loggedIn,
    setError,
    status,
    wallet,
  };
}

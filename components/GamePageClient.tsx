"use client";

import { useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useConnection } from "@solana/wallet-adapter-react";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  Transaction,
  type Connection,
  type SendOptions,
  type TransactionSignature,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
  getMint,
} from "@solana/spl-token";
import Image from "next/image";
import { FaPlay } from "react-icons/fa";
import { toast } from "sonner";
import { PurchaseGate } from "@/components/play/PurchaseGate";
import {
  fetchGameUserProfile,
  startGameSession,
  validateGameTransaction,
} from "@/components/play/api";
import {
  gameOwnerWalletAddress,
  MIN_SOL_FEE_BUFFER_LAMPORTS,
  tokenMintAddress,
} from "@/components/play/config";
import { usePlayAuthSession } from "@/components/play/usePlayAuthSession";
import { useGameConfig } from "@/components/play/useGameConfig";
import { useLeaderboard } from "@/components/play/useLeaderboard";
import { useTokenBalance } from "@/components/play/useTokenBalance";
import {
  createSessionStartPayload,
  installReactUnityBridge,
  UNITY_BRIDGE_OBJECT,
  UNITY_SESSION_START_METHOD,
} from "@/components/play/unityBridge";
import { useUnityLaunch } from "@/components/play/useUnityLaunch";
import type {
  GameSessionStartData,
  ProfileWalletData,
  PurchaseState,
} from "@/components/play/types";

export const GamePageClient = () => {
  const { connection } = useConnection();
  const { connect, connected, wallet } = useWallet();

  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [showLearnMore, setShowLearnMore] = useState(false);
  const [hasGameAccess, setHasGameAccess] = useState(false);
  const [purchaseState, setPurchaseState] = useState<PurchaseState>("idle");
  const [powerupQuantities, setPowerupQuantities] = useState<Record<string, number>>({});
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileData, setProfileData] = useState<ProfileWalletData | null>(null);
  const [profileError, setProfileError] = useState("");
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [showAddBalanceHelp, setShowAddBalanceHelp] = useState(false);
  const [showInsufficientBalanceWarning, setShowInsufficientBalanceWarning] = useState(false);
  const lastToastedErrorRef = useRef<string>("");
  const [gameSessionData, setGameSessionData] = useState<GameSessionStartData | null>(null);
  const lastSentUnitySessionIdRef = useRef<string | null>(null);
  const WALLET_READY_RETRIES = 12;
  const WALLET_READY_INTERVAL_MS = 100;

  type SolanaWindow = Window & {
    solana?: {
      publicKey?: {
        toString: () => string;
      };
    };
  };

  const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const {
    authAddress,
    authChain,
    authToken,
    clearAuthState,
    error,
    handleDisconnect,
    handleLogin,
    loggedIn,
    setError,
    status,
  } = usePlayAuthSession(isMobileDevice);

  const { getTokenBalance, tokenBalance, tokenBalanceLoading } = useTokenBalance({
    authAddress,
    authChain,
    onError: setError,
  });
  const { gameConfig, gameConfigLoading } = useGameConfig({ onError: setError });
  const { leaderboard, leaderboardLoading } = useLeaderboard({ onError: setError });

  const {
    canvasRef,
    fullscreenHostRef,
    gameHeight,
    gameWidth,
    isFullscreen,
    sendUnityMessage,
    toggleFullscreen,
    unityContainerRef,
    unityLoaded,
    unityProgress,
  } = useUnityLaunch({
    enabled: loggedIn && hasGameAccess,
    onError: setError,
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const ua = navigator.userAgent || "";
    setIsMobileDevice(/Android|iPhone|iPad|iPod|Mobile/i.test(ua));
  }, []);

  useEffect(() => {
    if (!error) {
      lastToastedErrorRef.current = "";
      return;
    }

    if (lastToastedErrorRef.current === error) {
      return;
    }

    lastToastedErrorRef.current = error;
    toast.error(error);
  }, [error]);

  useEffect(() => {
    if (!loggedIn || !authAddress || authChain !== "solana") {
      return;
    }

    void getTokenBalance();
  }, [authAddress, authChain, getTokenBalance, loggedIn]);

  useEffect(() => {
    if (!gameConfig) {
      setPowerupQuantities({});
      return;
    }

    const validIds = new Set(gameConfig.powerups.map((powerup) => powerup.id));
    setPowerupQuantities((prev) => {
      const next = Object.fromEntries(Object.entries(prev).filter(([id]) => validIds.has(id)));
      return Object.keys(next).length === Object.keys(prev).length ? prev : next;
    });
  }, [gameConfig]);

  const increasePowerup = (id: string) => {
    setPowerupQuantities((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const decreasePowerup = (id: string) => {
    setPowerupQuantities((prev) => {
      const current = prev[id] ?? 0;
      if (current <= 1) {
        const rest = { ...prev };
        delete rest[id];
        return rest;
      }
      return { ...prev, [id]: current - 1 };
    });
  };

  const activePowerups = gameConfig?.powerups ?? [];
  const entryFee = gameConfig?.entryFee ?? 0;
  const coinType = gameConfig?.coinType ?? "SOLA";
  const selectedPowerupsCost = activePowerups.reduce(
    (sum, item) => sum + item.amount * (powerupQuantities[item.id] ?? 0),
    0,
  );
  const totalPurchaseAmount = entryFee + selectedPowerupsCost;
  const numericTokenBalance = tokenBalance ?? 0;
  const isBalanceKnown = tokenBalance !== null && !tokenBalanceLoading;
  const isBalanceInsufficient = isBalanceKnown ? showInsufficientBalanceWarning : false;

  useEffect(() => {
    if (tokenBalanceLoading || tokenBalance === null) {
      return;
    }

    setShowInsufficientBalanceWarning(tokenBalance < totalPurchaseAmount);
  }, [tokenBalance, tokenBalanceLoading, totalPurchaseAmount]);

  useEffect(() => {
    const isSessionValidateFailedPayload = (
      payload: unknown,
    ): payload is { code?: string; force_login?: boolean; message?: string } =>
      typeof payload === "object" &&
      payload !== null &&
      (!("code" in payload) || typeof (payload as { code?: unknown }).code === "string") &&
      (!("force_login" in payload) || typeof (payload as { force_login?: unknown }).force_login === "boolean") &&
      (!("message" in payload) || typeof (payload as { message?: unknown }).message === "string");

    const cleanup = installReactUnityBridge((message) => {
      if (message.event === "SESSION_VALIDATE_FAILED") {
        const payload = isSessionValidateFailedPayload(message.payload)
          ? message.payload
          : undefined;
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
    if (!unityLoaded || !hasGameAccess || !gameSessionData) {
      return;
    }

    const currentSessionId = gameSessionData.session_id ?? null;
    if (!currentSessionId) {
      return;
    }

    if (lastSentUnitySessionIdRef.current === currentSessionId) {
      return;
    }

    const payload = JSON.stringify(createSessionStartPayload(gameSessionData));
    const sent = sendUnityMessage(UNITY_BRIDGE_OBJECT, UNITY_SESSION_START_METHOD, payload);

    if (sent) {
      lastSentUnitySessionIdRef.current = currentSessionId;
    } else {
      setError("Unable to deliver session payload to Unity bridge.");
    }
  }, [gameSessionData, hasGameAccess, sendUnityMessage, setError, unityLoaded]);

  const waitForWalletReady = async <T,>(resolveValue: () => T | null): Promise<T | null> => {
    for (let attempt = 0; attempt < WALLET_READY_RETRIES; attempt += 1) {
      const value = resolveValue();
      if (value !== null) {
        return value;
      }
      await sleep(WALLET_READY_INTERVAL_MS);
    }

    return null;
  };

  const resolveConnectedAddress = async (): Promise<string> => {
    const adapterAddress = await waitForWalletReady(
      () => wallet?.adapter?.publicKey?.toBase58() ?? null,
    );

    if (adapterAddress) {
      return adapterAddress;
    }

    const fallbackAddress = await waitForWalletReady(
      () => (window as SolanaWindow).solana?.publicKey?.toString() ?? null,
    );

    if (!fallbackAddress) {
      const walletName = wallet?.adapter?.name || "unknown wallet";
      throw new Error(
        `Wallet address unavailable (${walletName}). ` +
          `The wallet may still be initializing or disconnected.`,
      );
    }

    const selectedWalletName = wallet?.adapter?.name?.toLowerCase() ?? "";
    const isPhantomSelected = selectedWalletName.includes("phantom");
    if (!isPhantomSelected) {
      throw new Error(
        "Wallet address unavailable from selected adapter. " +
          "Please reconnect your selected wallet.",
      );
    }

    return fallbackAddress;
  };

  type TransactionSender = (
    transaction: Transaction,
    connection: Connection,
    options?: SendOptions,
  ) => Promise<TransactionSignature>;

  const resolveTransactionSender =
    async (): Promise<TransactionSender> => {
      const sender = await waitForWalletReady(() => {
        const adapter = wallet?.adapter;

        if (!adapter?.sendTransaction) {
          return null;
        }

        return adapter.sendTransaction.bind(
          adapter,
        ) as TransactionSender;
      });

      if (!sender) {
        const walletName =
          wallet?.adapter?.name || "unknown wallet";

        throw new Error(
          `Wallet adapter is not ready for transactions (${walletName}).`,
        );
      }

      return sender;
    };

  const toBaseUnits = (amount: number, decimals: number): bigint => {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Invalid transfer amount.");
    }

    const normalized = amount.toFixed(decimals);
    const [whole, fraction = ""] = normalized.split(".");
    const paddedFraction = fraction.padEnd(decimals, "0");
    const raw = `${whole}${paddedFraction}`.replace(/^0+(?=\d)/, "");

    return BigInt(raw || "0");
  };

  const handleBuyNow = async () => {
    if (purchaseState === "verifying") {
      return;
    }

    if (!loggedIn) {
      setError("Login required before purchase.");
      return;
    }
    if (gameConfigLoading) {
      setError("Game config is still loading.");
      return;
    }
    if (!gameConfig) {
      setError("Game config is unavailable.");
      return;
    }
    if (!authToken) {
      setError("Session token is missing. Please sign in again.");
      return;
    }

    setError("");
    const latestBalance = await getTokenBalance();
    if (latestBalance === null) {
      return;
    }

    if (latestBalance < totalPurchaseAmount) {
      setError(`Insufficient balance. Required: ${totalPurchaseAmount} ${coinType.toUpperCase()}, Available: ${latestBalance} ${coinType.toUpperCase()}.`);
      return;
    }

    try {
      setPurchaseState("verifying");
      if (!connected) {
        if (!wallet) {
          throw new Error("Select a wallet to continue.");
        }
        await connect();
      }

      const payerAddress = await resolveConnectedAddress();
      if (authAddress && payerAddress !== authAddress) {
        clearAuthState("Wallet changed. Please sign in again.");
        return;
      }

      const payerPublicKey = new PublicKey(payerAddress);
      const solBalanceLamports = await connection.getBalance(payerPublicKey, "confirmed");
      if (solBalanceLamports < MIN_SOL_FEE_BUFFER_LAMPORTS) {
        const solBalance = solBalanceLamports / LAMPORTS_PER_SOL;
        const minRequired = MIN_SOL_FEE_BUFFER_LAMPORTS / LAMPORTS_PER_SOL;
        throw new Error(
          `Insufficient SOL for network fees. Available: ${solBalance.toFixed(6)} SOL. Keep at least ${minRequired.toFixed(3)} SOL in the wallet.`,
        );
      }
      if (!tokenMintAddress) {
        throw new Error("NEXT_PUBLIC_TOKEN_MINT_ADDRESS is not configured.");
      }
      if (!gameOwnerWalletAddress) {
        throw new Error("NEXT_PUBLIC_TREASURY_WALLET is not configured.");
      }

      const mintPublicKey = new PublicKey(tokenMintAddress);
      const gameOwnerPublicKey = new PublicKey(gameOwnerWalletAddress);
      const senderTokenAccount = await getAssociatedTokenAddress(mintPublicKey, payerPublicKey);
      const receiverTokenAccount = await getAssociatedTokenAddress(mintPublicKey, gameOwnerPublicKey);
      const mintInfo = await getMint(connection, mintPublicKey);
      const transferAmountBaseUnits = toBaseUnits(totalPurchaseAmount, mintInfo.decimals);

      const tx = new Transaction();
      const senderTokenInfo = await connection.getAccountInfo(senderTokenAccount);
      if (!senderTokenInfo) {
        throw new Error(
          `No ${coinType.toUpperCase()} token account found for this wallet. Add ${coinType.toUpperCase()} tokens to your wallet and try again.`,
        );
      }
      const receiverTokenInfo = await connection.getAccountInfo(receiverTokenAccount);
      // console.log("owner wallet info",receiverTokenInfo)
      if (!receiverTokenInfo) {
        tx.add(
          createAssociatedTokenAccountInstruction(
            payerPublicKey,
            receiverTokenAccount,
            gameOwnerPublicKey,
            mintPublicKey,
          ),
        );
      }

      tx.add(
        createTransferCheckedInstruction(
          senderTokenAccount,
          mintPublicKey,
          receiverTokenAccount,
          payerPublicKey,
          transferAmountBaseUnits,
          mintInfo.decimals,
        ),
      );

      const latestBlockhash = await connection.getLatestBlockhash("confirmed");
      tx.recentBlockhash = latestBlockhash.blockhash;
      tx.feePayer = payerPublicKey;

      // console.log("tx",tx)

      const sendTx = await resolveTransactionSender();
      let txSignature: string;
      try {
        txSignature = await sendTx(tx, connection);
      } catch (sendErr) {
        const message = sendErr instanceof Error ? sendErr.message : String(sendErr);
        if (message.includes("WalletNotConnectedError")) {
          await connect();
          const retrySendTx = await resolveTransactionSender();
          txSignature = await retrySendTx(tx, connection);
        } else {
          throw sendErr;
        }
      }

      try {
        await connection.confirmTransaction(
          {
            signature: txSignature,
            blockhash: latestBlockhash.blockhash,
            lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
          },
          "confirmed",
        );
      } catch (confirmErr) {
        const statusResponse = await connection.getSignatureStatuses([txSignature], {
          searchTransactionHistory: true,
        });
        const txStatus = statusResponse.value[0];
        const confirmation = txStatus?.confirmationStatus;
        if (txStatus?.err) {
          throw new Error(`Transaction failed on-chain: ${JSON.stringify(txStatus.err)}`);
        }
        if (confirmation !== "confirmed" && confirmation !== "finalized") {
          const reason = confirmErr instanceof Error ? confirmErr.message : "unknown confirmation error";
          throw new Error(`Confirmation pending. Verify signature: ${txSignature}. ${reason}`);
        }
      }

      // console.log("SOLA purchase transaction confirmed", {
      //   txSignature,
      //   senderWallet: payerAddress,
      //   receiverWallet: gameOwnerWalletAddress,
      //   tokenMint: tokenMintAddress,
      //   totalAmount: totalPurchaseAmount,
      //   tokenAmountBaseUnits: transferAmountBaseUnits.toString(),
      //   powerupQuantities,
      // });

      const selectedPowerups = gameConfig.powerups
        .map((powerup) => ({
          game_powerup_id: powerup.gamePowerupId,
          quantity: powerupQuantities[powerup.id] ?? 0,
        }))
        .filter((powerup) => powerup.quantity > 0);

      // const validationResponse = await validateGameTransaction(
      //   {
      //     wallet_id: payerAddress,
      //     game_uuid: gameConfig.gameUuid,
      //     transaction_signature: txSignature,
      //     powerups: selectedPowerups,
      //   },
      //   authToken,
      // );

      // if (!validationResponse.success) {
      //   throw new Error(validationResponse.message || "Backend transaction validation failed.");
      // }

      const sessionResponse = await startGameSession(payerAddress, authToken);
      if (!sessionResponse.success) {
        throw new Error(sessionResponse.message || "Unable to start game session.");
      }

      const sessionData = sessionResponse.data?.[0] ?? null;
      if (!sessionData) {
        throw new Error("Game session payload is missing.");
      }
      setGameSessionData(sessionData);
      lastSentUnitySessionIdRef.current = null;

      await getTokenBalance();
      setHasGameAccess(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown transfer error";
      setError(`Token transfer failed: ${message}`);
    } finally {
      setPurchaseState("idle");
    }
  };

  const handleOpenProfile = async () => {
    if (!authToken) {
      setError("Session token is missing. Please sign in again.");
      return;
    }

    setShowProfilePanel(true);
    setProfileLoading(true);
    setProfileError("");

    try {
      const response = await fetchGameUserProfile(authToken);
      if (!response.success) {
        throw new Error(response.message || "Failed to load profile.");
      }
      setProfileData(response.data?.[0] ?? null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load profile.";
      setError(message);
      setProfileError(message);
      setProfileData(null);
    } finally {
      setProfileLoading(false);
    }
  };

  const isBusy = status !== "idle";
  const isVerifyingPurchase = purchaseState === "verifying";
  const shortAddress = authAddress ? `${authAddress.slice(0, 8)}........${authAddress.slice(-4)}` : "-";
  const tokenBalanceLabel = tokenBalanceLoading || tokenBalance === null
    ? "Loading..."
    : tokenBalance !== null
      ? `${tokenBalance}`
      : "-";
  const connectPlayLabel = isBusy
    ? status === "connecting"
      ? "Connecting..."
      : status === "signing"
        ? "Signing..."
        : "Authenticating..."
    : "Connect Wallet";
  const gameShellClass = "h-full w-full rounded-2xl border border-white/20 bg-black/40";
  const formatWalletLabel = (walletId: string) =>
    walletId.length > 10 ? `${walletId.slice(0, 4)}...${walletId.slice(-4)}` : walletId;

  return (
    <main className="min-h-screen w-full bg-sol-dark px-4 py-6 text-white lg:px-8 xl:px-10 2xl:px-12">
      <section className="mx-auto flex w-full max-w-[1840px] flex-col items-center text-center">
        <div className="mb-8 xl:mb-10">
          <h1 className="text-3xl font-black md:text-5xl">Play <span className="text-[var(--h2-green)]">SOLA</span></h1>

          {/* {!loggedIn ? (
            <p className="mt-4 text-sm text-gray-300 md:text-base">
              Connect wallet and sign in to unlock the game.
            </p>)
          :
            <p className="mt-4 text-sm text-gray-300 md:text-base">
              Connect wallet and sign in to unlock the game.
            </p>
          } */}
        </div>

        <div className="mx-auto w-full">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-stretch xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="w-full">
              <div className={`w-full ${loggedIn && hasGameAccess ? "aspect-video" : ""}`}>
                {!loggedIn ? (
                  <div className={gameShellClass}>
                    <div className="relative flex w-full items-start justify-center overflow-y-auto rounded-2xl border border-cyan-400/40 bg-[radial-gradient(circle_at_top,#07183e_0%,#020814_48%,#01040b_100%)] p-4 sm:p-5 md:h-full md:items-center md:overflow-hidden md:p-7 xl:p-8">
                  <div className="pointer-events-none absolute left-0 top-0 h-1 w-full bg-[linear-gradient(90deg,#ff0055_0%,#00ffff_58%,#00ff41_100%)]" />
                  <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center justify-center py-3 sm:py-4">
                    <Image src="/logo.png" alt="SOLA" width={520} height={170} className="mb-3 h-auto w-[320px] max-w-full sm:mb-4 sm:w-[520px]" priority />

                    <div className="mt-5 space-y-2 text-center text-xs font-semibold uppercase tracking-wider h2-desc-text leading-loose">
                      <p className="text-[#c4c8db] h2-desc-text">
                        Dodge <span className="text-[#ff0055]">Bearish Red</span> Candles
                        <span className="mx-3 text-cyan-300">·</span>
                        Collect <span className="text-[#FFF000]">SOLA Coins</span>
                      </p>
                      <p className="text-[#c4c8db]">
                        Grab <span className="text-cyan-300">Power-Ups</span>
                        <span className="mx-3 text-cyan-300">·</span>
                        Survive The <span className="text-[#00ff41]">Market</span>
                        <span className="mx-3 text-cyan-300">·</span>
                        Reach Your <span className="text-[#FFF000]">All-Time High</span>
                      </p>
                    </div>

                    <div className="mt-6 grid w-full max-w-5xl grid-cols-1 gap-4 rounded-sm border border-cyan-400/50 bg-[#061227]/90 p-3 sm:p-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
                      {[
                        { icon: "/icons/DH.svg", title: "DIAMOND HANDS", color: "#d9a6ff", desc: "Grants invincibility against incoming hazards." },
                        { icon: "/icons/WA.svg", title: "WHALE ALERT", color: "#77c9ff", desc: "Attracts nearby coins for faster collection." },
                        { icon: "/icons/BR.svg", title: "BULL RUN", color: "#81ffb0", desc: "Doubles value of coins collected during rally." },
                        { icon: "/icons/BM.svg", title: "BEAR MARKET", color: "#ffaf63", desc: "Slows speed for better precision control." },
                        { icon: "/icons/AL.svg", title: "ALPHA LASER", color: "#ff7d7d", desc: "Neutralizes incoming red market candles." },
                        { icon: "/icons/RB.svg", title: "ROCKET BOOST", color: "#77f5df", desc: "Boosts upward to dodge obstacles quickly." },
                      ].map((item) => (
                        <div key={item.title} className="flex items-center gap-2 sm:gap-3">
                          <div
                            className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg sm:h-14 sm:w-20"
                            style={{ border: `1px solid ${item.color}`, backgroundColor: `${item.color}4A` }}
                          >
                            <Image src={item.icon} alt="" width={35} height={35} className="h-7 w-7 rounded-md object-cover sm:h-[35px] sm:w-[35px]" />
                          </div>
                          <div className="text-start">
                            <p className="mb-1 text-sm font-bold sm:text-base" style={{ color: item.color }}>
                              {item.title}
                            </p>
                            <p className="text-[9px] text-[#c5ccde] h2-desc-text">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {isMobileDevice && (
                      <p className="mt-4 max-w-md text-sm text-yellow-300">
                        Unity WebGL is desktop-first. For best results, open this page on desktop browser.
                      </p>
                    )}

                    <span className="play-cta-glow-wrap mt-7 sm:mt-10">
                      <button
                        onClick={handleLogin}
                        disabled={isBusy || isMobileDevice}
                        className="inline-flex h-14 cursor-pointer items-center justify-center gap-2 border border-[#FFF000] bg-[#FFF000] px-10 text-base font-black uppercase tracking-[0.08em] text-black transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                        style={{ clipPath: "polygon(8% 0,100% 0,92% 100%,0 100%)" }}
                      >
                        <FaPlay />
                        {isMobileDevice ? "Desktop Required" : connectPlayLabel}
                      </button>
                    </span>

                    <p className="mt-6 text-center text-xs font-semibold uppercase tracking-wider text-[#d9a6ff] h2-desc-text">
                      Space · Up-arrow = Jump | Unlimited Jumps | P = Pause | Space = bullets
                    </p>
                  </div>
                    </div>
                  </div>
                ) : !hasGameAccess ? (
                  <div className={gameShellClass}>
                    <PurchaseGate
                      coinType={coinType}
                      entryFee={entryFee}
                      gameConfigLoading={gameConfigLoading}
                      handleBuyNow={handleBuyNow}
                      handleDisconnect={handleDisconnect}
                      isBalanceInsufficient={isBalanceInsufficient}
                      isBalanceKnown={isBalanceKnown}
                      isVerifyingPurchase={isVerifyingPurchase}
                      numericTokenBalance={numericTokenBalance}
                      onCloseAddBalanceHelp={() => setShowAddBalanceHelp(false)}
                      onCloseProfile={() => setShowProfilePanel(false)}
                      onDecreasePowerup={decreasePowerup}
                      onIncreasePowerup={increasePowerup}
                      onOpenProfile={() => void handleOpenProfile()}
                      onRefreshBalance={() => void getTokenBalance()}
                      onShowAddBalanceHelp={() => setShowAddBalanceHelp(true)}
                      onToggleWalletMenu={() => setWalletMenuOpen((value) => !value)}
                      powerupQuantities={powerupQuantities}
                      powerups={activePowerups}
                      profileData={profileData}
                      profileError={profileError}
                      profileLoading={profileLoading}
                      shortAddress={shortAddress}
                      showAddBalanceHelp={showAddBalanceHelp}
                      showProfilePanel={showProfilePanel}
                      tokenBalanceLabel={tokenBalanceLabel}
                      tokenBalanceLoading={tokenBalanceLoading}
                      totalPurchaseAmount={totalPurchaseAmount}
                      walletMenuOpen={walletMenuOpen}
                    />
                  </div>
                ) : (
                  <div className={gameShellClass}>
                    <div ref={fullscreenHostRef} className="flex h-full w-full items-center justify-center overflow-hidden bg-black">
                      <div
                        ref={unityContainerRef}
                        id="unity-container"
                        className={`relative overflow-hidden bg-black ${isFullscreen ? "rounded-none border-0" : "rounded-2xl border border-cyan-400/40"}`}
                        style={{
                          aspectRatio: `${gameWidth} / ${gameHeight}`,
                          width: isFullscreen ? "min(100vw, calc(100vh * 16 / 9))" : "100%",
                          height: isFullscreen ? "min(100vh, calc(100vw * 9 / 16))" : "100%",
                        }}
                      >
                        <canvas
                          id="unity-canvas"
                          ref={canvasRef}
                          className="h-full w-full bg-black"
                          width={gameWidth}
                          height={gameHeight}
                          aria-label="SOLA Unity game canvas"
                        />

                        {!unityLoaded && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70">
                            <p className="text-sm text-gray-200">Launching game... {unityProgress}%</p>
                          </div>
                        )}

                        {!isFullscreen && (
                          <button
                            type="button"
                            onClick={toggleFullscreen}
                            aria-label="Enter fullscreen"
                            title="Enter fullscreen"
                            className="absolute bottom-3 right-3 z-10 cursor-pointer rounded-md border border-white/30 bg-black/60 p-2 text-white transition-colors hover:bg-black/80"
                          >
                            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M8 3H3v5" />
                              <path d="M16 3h5v5" />
                              <path d="M21 16v5h-5" />
                              <path d="M3 16v5h5" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="relative flex flex-col gap-4 xl:h-full xl:min-h-0">
              <div className="rounded-2xl border border-cyan-400/40 bg-[radial-gradient(circle_at_top,#07183e_0%,#020814_48%,#01040b_100%)] p-5 text-left xl:min-h-[220px]">
                <h2 className="text-lg font-bold text-white">How To Play</h2>
                <ul className="mt-3 space-y-2 text-[10px] text-gray-400 h2-desc-text">
                  <li>1.Connect your wallet and sign in.</li>
                  <li>2.Dodge obstacles and collect rewards.</li>
                  <li>3.Survive longer to increase your score.</li>
                </ul>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowLearnMore(true)}
                    className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-sol-green underline underline-offset-4 hover:text-[var(--h2-yellow)]"
                  >
                    Learn more
                  </button>
                </div>
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-cyan-400/40 bg-[radial-gradient(circle_at_top,#07183e_0%,#020814_48%,#01040b_100%)] p-5 text-left">
                <h2 className="text-lg font-bold text-white tracking-wider">Leaderboard</h2>
                <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border border-white/10">
                  <div className="grid grid-cols-[56px_1fr_84px] bg-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-300">
                    <span>Rank</span>
                    <span>Wallet</span>
                    <span className="text-right">Score</span>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto">
                    {leaderboardLoading ? (
                      <div className="px-3 py-4 text-sm text-gray-400">Loading leaderboard...</div>
                    ) : leaderboard.length === 0 ? (
                      <div className="px-3 py-4 text-[10px] text-gray-400 h2-desc-text">No leaderboard data available.</div>
                    ) : (
                      leaderboard.map((row) => (
                        <div
                          key={`${row.rank}-${row.user_id}-${row.wallet_id}`}
                          className="grid grid-cols-[56px_1fr_84px] border-t border-white/10 px-3 py-2 text-sm"
                        >
                          <span className="text-[var(--h2-yellow)]">#{row.rank}</span>
                          <span className="text-gray-200">{formatWalletLabel(row.wallet_id)}</span>
                          <span className="text-right font-semibold text-sol-green">{row.best_final_pnl}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {showLearnMore && (
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
              <div className="w-full max-w-2xl rounded-xl border border-white/20 bg-[#090d18] p-6 text-left">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white">SOLA Game Guide</h3>
                  <button
                    type="button"
                    onClick={() => setShowLearnMore(false)}
                    className="cursor-pointer rounded-md border border-white/20 px-2 py-1 text-sm text-gray-300 hover:bg-white/10"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-4 text-[10px] text-gray-200 h2-desc-text leading-6">
                  <p>1. SOLA is a fast-paced skill game built on Solana market movement themes.</p>
                  <p>2. You navigate obstacles, collect points, and push for higher leaderboard ranks each run.</p>
                  <p>3. Future updates may include missions, reward multipliers, and seasonal ranking resets.</p>
                </div>
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowLearnMore(false)}
                    className="cursor-pointer rounded-md border border-sol-green/50 bg-sol-green/10 px-4 py-2 text-sm font-semibold text-sol-green hover:bg-sol-green/20"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

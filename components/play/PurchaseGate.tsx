"use client";

import Image from "next/image";
import { useMemo } from "react";
import { FaPlay } from "react-icons/fa";
import { IoPerson } from "react-icons/io5";
import { RefreshCw, X } from "lucide-react";
import type { ProfileWalletData, PowerupStoreItem } from "./types";

interface PurchaseGateProps {
  coinType: string;
  entryFee: number;
  gameConfigLoading: boolean;
  handleDisconnect: () => void | Promise<void>;
  handleBuyNow: () => void | Promise<void>;
  isBalanceInsufficient: boolean;
  isBalanceKnown: boolean;
  isVerifyingPurchase: boolean;
  numericTokenBalance: number;
  onCloseAddBalanceHelp: () => void;
  onCloseProfile: () => void;
  onDecreasePowerup: (id: string) => void;
  onIncreasePowerup: (id: string) => void;
  onOpenProfile: () => void;
  onRefreshBalance: () => void | Promise<void>;
  onShowAddBalanceHelp: () => void;
  onToggleWalletMenu: () => void;
  powerupQuantities: Record<string, number>;
  powerups: PowerupStoreItem[];
  profileData: ProfileWalletData | null;
  profileError: string;
  profileLoading: boolean;
  shortAddress: string;
  showAddBalanceHelp: boolean;
  showProfilePanel: boolean;
  tokenBalanceLabel: string;
  tokenBalanceLoading: boolean;
  totalPurchaseAmount: number;
  walletMenuOpen: boolean;
}

export function PurchaseGate({
  coinType,
  entryFee,
  gameConfigLoading,
  handleDisconnect,
  handleBuyNow,
  isBalanceInsufficient,
  isBalanceKnown,
  isVerifyingPurchase,
  numericTokenBalance,
  onCloseAddBalanceHelp,
  onCloseProfile,
  onDecreasePowerup,
  onIncreasePowerup,
  onOpenProfile,
  onRefreshBalance,
  onShowAddBalanceHelp,
  onToggleWalletMenu,
  powerupQuantities,
  powerups,
  profileData,
  profileError,
  profileLoading,
  shortAddress,
  showAddBalanceHelp,
  showProfilePanel,
  tokenBalanceLabel,
  tokenBalanceLoading,
  totalPurchaseAmount,
  walletMenuOpen,
}: PurchaseGateProps) {
  const formatAmount = (value: number) =>
    Number.isInteger(value) ? `${value}` : value.toFixed(2).replace(/\.?0+$/, "");
  const skeletonCards = Array.from({ length: 3 });
  const profileScores = profileData?.scores;

  const getScoreLabel = (value: number | null | undefined): string =>
    value === null || value === undefined ? "-" : `${value}`;

  const rankingLabel =
    profileScores?.network_ranking === null || profileScores?.network_ranking === undefined
      ? "-"
      : `#${profileScores.network_ranking}`;

  const scoreCards = useMemo(
    () => (profileLoading
      ? [
          ["Loading...", "Peak Yield (PNL)"],
          ["Loading...", "Cumulative Yield"],
          ["Loading...", "Sessions Executed"],
          ["Loading...", "Network Ranking"],
          ["Loading...", "Avg Yield / Session"],
          ["Loading...", "Peak Volatility"],
        ]
      : [
          [getScoreLabel(profileScores?.peak_yield), "Peak Yield (PNL)"],
          [getScoreLabel(profileScores?.cumulative_yield), "Cumulative Yield"],
          [getScoreLabel(profileScores?.sessions_executed), "Sessions Executed"],
          [rankingLabel, "Network Ranking"],
          [getScoreLabel(profileScores?.avg_yeild_per_session), "Avg Yield / Session"],
          [getScoreLabel(profileScores?.peak_volatility), "Peak Volatility"],
        ]),
    [profileLoading, profileScores, rankingLabel],
  );

  const profileInventory = useMemo(() => {
    const responseInventory =
      Array.isArray(profileData?.powerups_inventory_details) ? profileData.powerups_inventory_details : [];

    if (responseInventory.length > 0) {
      return responseInventory.map((item) => {
        const fallbackPowerup =
          powerups.find((powerup) => powerup.gamePowerupId === item.game_powerup_id) ||
          powerups.find((powerup) => powerup.code === item.powerup_code);
        return {
          icon: item.image_url || item.icon || fallbackPowerup?.icon || "/icons/WA.svg",
          quantity: item.quantity ?? 0,
          label: item.powerup_name || fallbackPowerup?.title || item.powerup_code || "Powerup",
        };
      });
    }

    return powerups.map((powerup) => ({
      icon: powerup.icon,
      quantity: 0,
      label: powerup.title,
    }));
  }, [powerups, profileData]);

  return (
    <>
      <div className="h-full w-full overflow-auto rounded-xl border border-cyan-400/40 bg-[radial-gradient(circle_at_top,#07183e_0%,#020814_48%,#01040b_100%)] p-6 text-left">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-4 lg:mb-10 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex cursor-pointer items-center gap-2 rounded-sm border border-cyan-400/70 bg-[#081430] px-4 py-2 text-[11px] tracking-wide text-[#b9d4ff]"
            >
              <IoPerson size={18} fill="#00FFFF" />
              OPERATOR_IDENTITY
            </button>
            <div className="flex items-center gap-2 rounded-sm border border-cyan-400/70 bg-[#081430] px-3 py-2 text-[11px] tracking-wide text-[#b9d4ff]">
              <span className="uppercase">Token Balance:</span>
              <span className="font-bold text-[var(--h2-yellow)]">{tokenBalanceLabel}</span>
              <span className="uppercase">{coinType}</span>
              <button
                type="button"
                onClick={onRefreshBalance}
                disabled={tokenBalanceLoading}
                aria-label="Refresh token balance"
                className="cursor-pointer text-cyan-300 transition hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw size={12} className={tokenBalanceLoading ? "animate-spin" : ""} />
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={onToggleWalletMenu}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-cyan-400/70 bg-[#081430] px-4 py-2 text-[11px] tracking-wide text-[#b9d4ff]"
              >
                {shortAddress}
                <span className="text-xs opacity-80">{walletMenuOpen ? "▲" : "▼"}</span>
              </button>

              {walletMenuOpen && (
                <div className="absolute right-0 z-20 mt-2 w-60 rounded-md border border-cyan-400/40 bg-[#081430] p-3 text-left shadow-lg">
                  <button
                    onClick={handleDisconnect}
                    className="w-full cursor-pointer rounded-md border border-red-400/60 bg-red-500/10 px-3 py-1.5 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/20"
                  >
                    Disconnect Wallet
                  </button>
                </div>
              )}
            </div>
          </div>

          <h2 className="text-2xl font-black text-white">Game Entry</h2>
          <p className="mt-2 text-xs text-gray-300 h2-desc-text">Choose your loadout and start the run.</p>

          <div className="mt-4 grid w-[50%] gap-3 md:grid-cols-1">
            <div className="rounded-lg border border-sol-yellow/50 bg-sol-yellow/10 p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--h2-yellow)]">Base Entry Fee</p>
              {gameConfigLoading ? (
                <div className="mt-3 h-8 w-40 animate-pulse rounded bg-sol-yellow/20" />
              ) : (
                <p className="mt-2 text-2xl font-black text-[var(--h2-yellow)]">
                  {formatAmount(entryFee)} {coinType.toUpperCase()}
                </p>
              )}
            </div>
          </div>

          <h3 className="mt-6 text-lg font-bold text-white">Add-on Power Ups</h3>
          <p className="mt-2 text-xs text-gray-300 h2-desc-text">Power-ups are added to your inventory. Use them any time across any run - they never expire and are consumed only when activated.</p>
          <div className="mt-3 grid gap-4 md:grid-cols-3">
            {gameConfigLoading ? (
              skeletonCards.map((_, index) => (
                <div key={`powerup-skeleton-${index}`} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="h-14 w-14 animate-pulse rounded-md bg-white/10" />
                    <div className="h-5 w-28 animate-pulse rounded bg-white/10" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-2.5 w-full animate-pulse rounded bg-white/10" />
                    <div className="h-2.5 w-4/5 animate-pulse rounded bg-white/10" />
                  </div>
                  <div className="mt-4 h-6 w-24 animate-pulse rounded bg-white/10" />
                  <div className="mt-3 h-10 w-full animate-pulse rounded-md bg-white/10" />
                </div>
              ))
            ) : powerups.length === 0 ? (
              <div className="md:col-span-3 rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-gray-400">
                No active power-ups available for this game.
              </div>
            ) : (
            powerups.map((item) => {
              const quantity = powerupQuantities[item.id] ?? 0;
              const selected = quantity > 0;

              return (
                <div
                  key={item.id}
                  className="rounded-lg border p-4"
                  style={{
                    borderColor: selected ? item.color : "rgba(255,255,255,0.2)",
                    backgroundColor: selected ? `${item.color}1f` : "rgba(255,255,255,0.03)",
                  }}
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-md"
                      style={{ backgroundColor: `${item.color}30`, border: `1px solid ${item.color}` }}
                    >
                      <Image src={item.icon} alt={item.title} width={60} height={34} className="h-9 w-9 object-contain" />
                    </div>
                    <p className="text-sm font-bold" style={{ color: item.color }}>
                      {item.title}
                    </p>
                  </div>
                  <p className="min-h-10 text-[9px] text-gray-300 h2-desc-text">{item.desc}</p>
                  <p className="mt-3 text-lg font-bold text-white">{formatAmount(item.amount)} {coinType.toUpperCase()}</p>
                  {quantity === 0 ? (
                    <button
                      type="button"
                      onClick={() => onIncreasePowerup(item.id)}
                      className="mt-3 w-full cursor-pointer rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-wide"
                      style={{ borderColor: item.color, color: item.color, backgroundColor: "transparent" }}
                    >
                      Purchase
                    </button>
                  ) : (
                    <div className="mt-3 flex items-center justify-between rounded-md border px-2 py-1.5" style={{ borderColor: item.color }}>
                      <button
                        type="button"
                        onClick={() => onDecreasePowerup(item.id)}
                        className="h-7 w-7 cursor-pointer rounded border text-sm font-bold"
                        style={{ borderColor: item.color, color: item.color }}
                      >
                        -
                      </button>
                      <span className="text-sm font-bold text-white">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => onIncreasePowerup(item.id)}
                        className="h-7 w-7 cursor-pointer rounded border text-sm font-bold"
                        style={{ borderColor: item.color, color: item.color }}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              );
            }))}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-lg border border-white/20 bg-white/5 p-4 md:flex-row md:items-center">
            <p className="text-sm text-gray-200">
              Total Amount: <span className="font-black text-lg text-[var(--h2-green)]">{formatAmount(totalPurchaseAmount)} {coinType.toUpperCase()}</span>
            </p>
            {isBalanceKnown && isBalanceInsufficient && (
              <p className="max-w-[400px] text-[9px] text-red-300 h2-desc-text">
                Insufficient balance. Need {formatAmount(totalPurchaseAmount)} {coinType}, available {formatAmount(numericTokenBalance)} {coinType}.{" "}
                <button type="button" onClick={onShowAddBalanceHelp} className="cursor-pointer underline text-[var(--h2-yellow)]">
                  How to add balance?
                </button>
              </p>
            )}
            <span className="play-cta-glow-wrap">
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={gameConfigLoading || isVerifyingPurchase || isBalanceInsufficient}
                className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#FFF000] bg-[#FFF000] px-8 py-3 text-sm font-black uppercase tracking-[0.08em] text-black transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                style={{ clipPath: "polygon(8% 0,100% 0,92% 100%,0 100%)" }}
              >
                <FaPlay />
                {gameConfigLoading ? "Loading..." : isVerifyingPurchase ? "Verifying..." : "Buy Now"}
              </button>
            </span>
          </div>
        </div>
      </div>

      {showProfilePanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(circle_at_top,#07183e_0%,#020814_48%,#01040b_100%)] p-4">
          <div className="w-full max-w-[760px] border-2 border-cyan-400/30 bg-[radial-gradient(circle_at_top,#07183e_0%,#020814_48%,#01040b_100%)] p-6 shadow-[0_0_30px_rgba(0,255,255,0.08)]">
            <div className="mb-5 flex items-center justify-between">
              <h3
                className="text-3xl font-black uppercase tracking-wide text-[var(--h2-yellow)]"
                style={{ textShadow: "0 0 8px rgba(255, 240, 0, 0.65), 0 0 18px rgba(255, 240, 0, 0.35)" }}
              >
                Operator_Profile
              </h3>
              <button
                type="button"
                onClick={onCloseProfile}
                className="h-10 w-10 cursor-pointer border border-cyan-400/30 bg-[#111a27] text-xl text-gray-300 transition-colors hover:text-white"
              >
                <X className="m-auto text-[#00FFFF]" />
              </button>
            </div>

            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center border border-sol-yellow/60 bg-[radial-gradient(circle_at_top,#07183e_0%,#020814_48%,#01040b_100%)] text-4xl text-[var(--h2-yellow)]">
                ⚡
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="mt-1 truncate text-2xl font-black text-[var(--h2-yellow)] text-start"
                  style={{ textShadow: "0 0 8px rgba(255, 240, 0, 0.65), 0 0 18px rgba(255, 240, 0, 0.35)" }}
                >
                  {shortAddress}
                </p>
                <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-gray-400 text-start h2-desc-text">
                  verified network operator
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {scoreCards.map(([value, label]) => (
                <div key={label} className="rounded-lg border border-[var(--h2-cyan)]/30 bg-[#060C23] p-3 text-center">
                  <p
                    className="text-xl font-black text-[var(--h2-yellow)]"
                    style={{ textShadow: "0 0 8px rgba(255, 240, 0, 0.65), 0 0 18px rgba(255, 240, 0, 0.35)" }}
                  >
                    {value}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-wide text-gray-400 h2-desc-text">{label}</p>
                </div>
              ))}
            </div>

            {!profileLoading && profileError && (
              <div className="mt-4 rounded-md border border-red-400/50 bg-red-500/10 px-3 py-2 text-[10px] text-red-300 h2-desc-text">
                {profileError}
              </div>
            )}

            <div className="mt-6">
              <p className="pb-2 text-[9px] uppercase tracking-[0.14em] text-gray-400 h2-desc-text text-start">Inventory_Equipment</p>
              {profileLoading ? (
                <div className="mt-2 grid gap-2 md:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={`profile-inventory-skeleton-${index}`} className="flex items-center gap-2 bg-[#060C23] p-2 shadow-[0_0_20px_rgba(255,255,255,0.05)]">
                      <div className="h-9 w-9 animate-pulse rounded bg-white/10" />
                      <div className="w-full">
                        <div className="h-4 w-8 animate-pulse rounded bg-white/10" />
                        <div className="mt-2 h-3 w-20 animate-pulse rounded bg-white/10" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-2 grid gap-2 md:grid-cols-3">
                  {profileInventory.map((item, index) => (
                    <div key={`${item.label}-${index}`} className="flex items-center gap-2 bg-[#060C23] p-2 shadow-[0_0_20px_rgba(255,255,255,0.05)]">
                      <Image src={item.icon} alt={item.label} width={35} height={40} />
                      <div className="text-[9px] uppercase">
                        <p className="pb-2 text-[12px] font-bold text-[var(--h2-yellow)]">{item.quantity}x</p>
                        <p className="text-gray-300 h2-desc-text">{item.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onCloseProfile}
              className="mt-7 h2-desc-text w-full border border-sol-yellow bg-sol-yellow py-3 text-center text-sm font-black uppercase tracking-[0.08em] text-black/70"
              style={{ clipPath: "polygon(1% 0,100% 0,99% 100%,0% 100%)" }}
            >
              [ Return_To_Terminal ]
            </button>
          </div>
        </div>
      )}

      {showAddBalanceHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xl rounded-xl border border-cyan-400/40 bg-[#081430] p-6 text-left">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-black text-[var(--h2-yellow)]">How To Add SOLA Balance</h3>
              <button
                type="button"
                onClick={onCloseAddBalanceHelp}
                className="cursor-pointer rounded border border-cyan-400/50 p-1 text-cyan-300 hover:bg-cyan-400/10"
              >
                <X size={16} />
              </button>
            </div>
            <ol className="space-y-2 text-[10px] text-gray-400 h2-desc-text">
              <li>1. Buy SOL on your preferred exchange.</li>
              <li>2. Transfer SOL to your Phantom wallet.</li>
              <li>3. Open pump.fun in your browser and connect wallet.</li>
              <li>4. Swap SOL to SOLA token on pump.fun.</li>
              <li>5. Confirm SOLA token appears in your wallet.</li>
              <li>6. Return here and click refresh beside Balance.</li>
            </ol>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onCloseAddBalanceHelp}
                className="rounded-md border border-[var(--h2-yellow)] bg-[var(--h2-yellow)] px-4 py-2 text-sm font-black text-black"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

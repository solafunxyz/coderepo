"use client";

import { useCallback, useState } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddress } from "@solana/spl-token";
import { tokenMintAddress } from "./config";
import type { WalletChain } from "./types";

interface UseTokenBalanceOptions {
  authAddress: string | null;
  authChain: WalletChain | null;
  onError: (message: string) => void;
}

export function useTokenBalance({ authAddress, authChain, onError }: UseTokenBalanceOptions) {
  const { connection } = useConnection();
  const [tokenBalance, setTokenBalance] = useState<number | null>(null);
  const [tokenBalanceLoading, setTokenBalanceLoading] = useState(false);

  const getTokenBalance = useCallback(async (): Promise<number | null> => {
    if (!authAddress || authChain !== "solana") {
      onError("Solana login is required to check SPL token balance.");
      return null;
    }

    if (!tokenMintAddress) {
      onError("NEXT_PUBLIC_TOKEN_MINT_ADDRESS is not configured.");
      return null;
    }

    try {
      onError("");
      setTokenBalanceLoading(true);
      const mintPublicKey = new PublicKey(tokenMintAddress);
      const ownerPublicKey = new PublicKey(authAddress);
      const associatedTokenAddress = await getAssociatedTokenAddress(
        mintPublicKey,
        ownerPublicKey,
      );

      let balance = 0;
      try {
        const tokenBalanceResponse = await connection.getTokenAccountBalance(associatedTokenAddress);
        balance = typeof tokenBalanceResponse.value.uiAmount === "number"
          ? tokenBalanceResponse.value.uiAmount
          : 0;
      } catch {
        // ATA may not exist yet for wallets that never received this token.
        balance = 0;
      }

      setTokenBalance(balance);
      return balance;
    } catch (err) {
      if (err instanceof Error) {
        onError(`Failed to fetch token balance: ${err.message}`);
      } else {
        onError("Failed to fetch token balance.");
      }
      return null;
    } finally {
      setTokenBalanceLoading(false);
    }
  }, [authAddress, authChain, connection, onError]);

  return {
    getTokenBalance,
    tokenBalance,
    tokenBalanceLoading,
  };
}

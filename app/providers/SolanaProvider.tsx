"use client";

import { FC, ReactNode, useMemo } from "react";
import { ConnectionProvider,WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-wallets";
import { clusterApiUrl } from "@solana/web3.js";
import "@solana/wallet-adapter-react-ui/styles.css";

export type SolanaCluster = "devnet" | "testnet" | "mainnet-beta";

interface Props {
  children: ReactNode;
}

const trim = (value: string | undefined): string => value?.trim() ?? "";

const normalizeUrl = (value: string | undefined): string =>
  trim(value).replace(/\/+$/, "");

const parseCluster = (value: string | undefined): SolanaCluster => {
  const cluster = trim(value).toLowerCase();

  if (cluster === "mainnet" || cluster === "mainnet-beta") {
    return "mainnet-beta";
  }

  if (cluster === "testnet") {
    return "testnet";
  }

  return "devnet";
};

const solanaCluster = parseCluster(process.env.NEXT_PUBLIC_SOLANA_CLUSTER);

const solanaRpcUrl = normalizeUrl(process.env.NEXT_PUBLIC_SOLANA_RPC_URL);

const SolanaProvider: FC<Props> = ({ children }) => {
  const endpoint = useMemo(() => solanaRpcUrl || clusterApiUrl(solanaCluster),[]);
  const wallets = useMemo(() => [new PhantomWalletAdapter()],[]);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};

export default SolanaProvider;

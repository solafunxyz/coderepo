import type { Metadata } from "next";
import { GamePageClient } from "@/components/GamePageClient";

export const metadata: Metadata = {
  title: "Play",
  description: "Play SOLA, the Solana-themed arcade game inspired by real market volatility.",
  alternates: {
    canonical: "/play",
  },
  openGraph: {
    title: "Play SOLA",
    description: "Jump into SOLA and play through Solana market action in real time.",
    url: "/play",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Play SOLA",
      },
    ],
  },
  twitter: {
    title: "Play SOLA",
    description: "Jump into SOLA and play through Solana market action in real time.",
    card: "summary_large_image",
    images: ["/logo.png"],
  },
};

export default function PlayPage() {
  return <GamePageClient />;
}

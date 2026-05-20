import type { Metadata } from "next";
import "./globals.css";
import SolanaProvider from "./providers/SolanaProvider";
import { Toaster } from "@/components/ui/toaster";
import { Orbitron } from "next/font/google";
import localFont from "next/font/local";

const trim = (value: string | undefined): string => value?.trim() ?? "";

const getMetadataBase = (): URL => {
  const configuredSiteUrl = trim(process.env.NEXT_PUBLIC_SITE_URL);

  try {
    return new URL(configuredSiteUrl || "https://solafun.xyz");
  } catch {
    return new URL("https://solafun.xyz");
  }
};

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  display: "swap",
});

const pressStart2P = localFont({
  src: "../public/Press_Start_2P/PressStart2P-Regular.ttf",
  variable: "--font-press-start",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "SOLA - Speed of Light Army",
    template: "%s | SOLA",
  },
  description: "SOLA is a Solana-themed arcade game inspired by market volatility.",
  applicationName: "SOLA Game",
  keywords: [
    "SOLA",
    "Solana game",
    "crypto game",
    "arcade game",
    "web3 game",
    "play to earn",
    "Speed of Light Army",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "SOLA - Speed of Light Army",
    description: "SOLA is a Solana-themed arcade game inspired by market volatility.",
    type: "website",
    siteName: "SOLA Game",
    url: "/",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "SOLA - Speed of Light Army",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SOLA - Speed of Light Army",
    description: "SOLA is a Solana-themed arcade game inspired by market volatility.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${orbitron.className} ${pressStart2P.variable}`} suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <SolanaProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </SolanaProvider>
      </body>
    </html>
  );
}

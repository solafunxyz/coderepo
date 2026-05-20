import type { Metadata } from "next";
import { Home2Page } from "@/components/home2/Home2Page";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
  },
};

export default function Home() {
  return <Home2Page />;
}

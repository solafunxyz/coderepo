"use client";

import { useEffect, useState } from "react";
import { ArmyCTA } from "./ArmyCTA";
import { DemoTabs } from "./DemoTabs";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { Journey } from "./Journey";
import { Navbar } from "./Navbar";
import { Powerups } from "./Powerups";
import { Ticker } from "./Ticker";
import { Token } from "./Token";
import {
  demoVideos,
  externalLinks,
  journeyPoints,
  navLinks,
  powerups,
  steps,
  tickerItems,
  tokenStats,
} from "./content";

export const Home2Page = () => {
  const [activeTab, setActiveTab] = useState<(typeof demoVideos)[number]["id"]>("w1");
  const [navSolidBorder, setNavSolidBorder] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("h2-visible");
          }
        });
      },
      { threshold: 0.1 },
    );

    const fadeElements = document.querySelectorAll(".h2-fade-up");
    fadeElements.forEach((element) => observer.observe(element));

    return () => {
      fadeElements.forEach((element) => observer.unobserve(element));
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setNavSolidBorder(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main className="home2-root relative overflow-x-hidden bg-[#030712] font-[var(--h2-font-barlow)] font-light text-[var(--h2-white)]">
      <Navbar links={navLinks} playHref={externalLinks.play} navSolidBorder={navSolidBorder} />
      <Hero playHref={externalLinks.play} xHref={externalLinks.x} />
      <Ticker items={tickerItems} />
      <Journey points={journeyPoints} />
      <HowItWorks steps={steps} />
      <Powerups items={powerups} />
      <Token stats={tokenStats} />
      <DemoTabs videos={demoVideos} activeTab={activeTab} onTabChange={setActiveTab} />
      <ArmyCTA playHref={externalLinks.play} xHref={externalLinks.x} />
      <Footer playHref={externalLinks.play} xHref={externalLinks.x} />
    </main>
  );
};

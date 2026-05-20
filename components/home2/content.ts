export type NavLink = { label: string; href: string };
export type JourneyPoint = {
  year: string;
  title: string;
  description: string;
  price: string;
  color: string;
};
export type Step = { title: string; description: string; icon: string };
export type Powerup = { icon: string; name: string; description: string,colour:string};
export type TokenStat = { label: string; value: string; sub: string };
export type DemoVideo = {
  id: "w1" | "w2" | "w3" | "w4";
  tabLabel: string;
  title: string;
  embedUrl?: string;
  placeholderTitle?: string;
  placeholderSubtitle?: string;
  metaLabel: string;
  badges: string[];
};

export const navLinks: NavLink[] = [
  { label: "Journey", href: "#journey" },
  { label: "Game", href: "#game" },
  { label: "Powerups", href: "#powerups" },
  { label: "$SOLA", href: "#token" },
  { label: "Demo", href: "#demo" },
];

export const tickerItems: string[] = [
  "$SOLA on pump.fun",
  "Speed of Light Army",
  "Fly the chart",
  "$1 -> $260 -> $8 -> $290",
  "Survive the pump. Dodge the crash.",
  "$SOLA on pump.fun",
  "Speed of Light Army",
  "Fly the chart",
  "$1 -> $260 -> $8 -> $290",
  "Survive the pump. Dodge the crash.",
];

export const journeyPoints: JourneyPoint[] = [
  {
    year: "2019",
    title: "Genesis",
    description: "Solana launches. Nobody is watching. The quiet before the storm.",
    price: "$0.50",
    color: "var(--h2-muted)",
  },
  {
    year: "2021",
    title: "The Rocket",
    description: "NFT boom. DeFi summer. Fastest L1 on earth takes off.",
    price: "$260",
    color: "var(--h2-green)",
  },
  {
    year: "2022",
    title: "The FTX Collapse",
    description: "The darkest chapter. Declared dead. The Army held.",
    price: "$8",
    color: "#FF4444",
  },
  {
    year: "2024",
    title: "The Return",
    description: "Strongest comeback in crypto. Speed of Light. Always.",
    price: "$290+",
    color: "var(--h2-cyan)",
  },
];

export const steps: Step[] = [
  {
    title: "Connect Wallet",
    description:
      "Link your Solana wallet in seconds. Phantom, Backpack, any Solana wallet. No friction. No delays. You're in.",
    icon: "◈",
  },
  {
    title: "Fly The Chart",
    description:
      "Control the SOLA Ranger through real SOL daily candles. Green candles lift you. Red candles end your run. Three lives. Infinite pressure.",
    icon: "◈",
  },
  {
    title: "Earn $SOLA",
    description:
      "Every coin collected, every level survived builds your score. Claim rewards directly to your wallet.",
    icon: "◈",
  },
];

export const powerups: Powerup[] = [
  {
    icon: "/icons/DH.png",
    name: "Diamond Hands",
    description: "Invincible through red candles. No damage. Pure momentum. The HODLer's dream.",
    colour:"#C6A1EC",
  },
  {
    icon: "/icons/WA.png",
    name: "Whale Alert",
    description: "Attracts all nearby coins automatically. Boost your collection without lifting a finger.",
    colour:"#5E96C9",
  },
  {
    icon: "/icons/BR.png",
    name: "Bull Run",
    description: "Doubles every coin you earn. Activate during pumps. Maximize your gains.",
    colour:"#5BB279",
  },
  {
    icon: "/icons/BM.png",
    name: "Bear Market",
    description: "Slows the entire game down. Breathe. React. Survive what would have killed you.",
    colour:"#BC7337",
  },
  {
    icon: "/icons/AL.png",
    name: "Laser Eyes",
    description: "Destroy candles blocking your path. Clear the way. Nothing stops the Army.",
    colour:"#E17A76",
  },
  {
    icon: "/icons/RB.png",
    name: "Rocket Boost",
    description: "Continuous upward thrust to clear high obstacles. Built for the vertical pumps.",
    colour:"#1D9581",
  },
];

export const tokenStats: TokenStat[] = [
  { label: "Launch", value: "FAIR", sub: "pump.fun · No insiders" },
  { label: "Chain", value: "SOL", sub: "Fastest L1 on earth" },
  { label: "Army", value: "SOLA", sub: "Speed of Light" },
  { label: "Type", value: "MEME", sub: "Community-powered" },
];

export const demoVideos: DemoVideo[] = [
  {
    id: "w1",
    tabLabel: "Week 1 - Game Reveal",
    title: "SOLA Week 1 - Game Reveal",
    embedUrl: "https://www.youtube.com/embed/jq9EtsDyNns",
    metaLabel: "Week 1 Submission",
    badges: ["Game Reveal", "SOL Chart Gameplay", "Speed of Light Army"],
  },
  {
    id: "w2",
    tabLabel: "Week 2 - Full Gameplay",
    title: "SOLA Week 2 - Full Gameplay",
    embedUrl: "https://www.youtube.com/embed/ppOwerKTu40",
    metaLabel: "Week 2 Submission",
    badges: ["Wallet Connect", "Powerups Live", "$SOLA Rewards"],
  },
  {
    id: "w3",
    tabLabel: "Week 3 - Update",
    title: "SOLA Week 3 - Update",
    embedUrl: "https://www.youtube.com/embed/Q9OuB5QmX_E",
    metaLabel: "Week 3 Submission",
    badges: ["Testing Complete", "Launch Ready"],
  },
  {
    id: "w4",
    tabLabel: "Week 4 - Final Version",
    title: "SOLA Week 4 - Update",
    embedUrl: "https://www.youtube.com/embed/B2GUPwBoMtU",
    metaLabel: "Week 4 Submission",
    badges: ["Intenal Testing", "Launch Ready"],
  },

];

export const externalLinks = {
  play: "/play",
  x: "https://x.com/SOLAonSOLANA",
};

import Image from "next/image";
import type { Powerup } from "./content";

type PowerupsProps = {
  items: Powerup[];
};

const toRgba = (hexColor: string, alpha: number) => {
  const hex = hexColor.replace("#", "").trim();
  const normalized = hex.length === 3 ? hex.split("").map((char) => `${char}${char}`).join("") : hex;
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);

  if ([r, g, b].some((channel) => Number.isNaN(channel))) {
    return `rgba(255, 255, 255, ${alpha})`;
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const Powerups = ({ items }: PowerupsProps) => {
  return (
    <section id="powerups" className="relative border-y border-[var(--h2-border)] bg-[#060C23] px-6 py-[80px] md:px-12">
      <div className="mb-6 flex items-center gap-3 font-[var(--h2-font-mono)] text-xs md:text-sm uppercase tracking-[4px] text-[var(--h2-cyan)]">
        Powerups
        <span className="h-px w-20 bg-[var(--h2-cyan)] opacity-30" />
      </div>
      <h2 className="mb-6 font-[var(--h2-font-bebas)] text-[clamp(48px,6vw,80px)] leading-none tracking-[2px] text-[var(--h2-white)] font-bold">
        YOUR EDGE
        <br />
        IN THE <span className="text-[var(--h2-green)]">STORM.</span>
      </h2>

      <div className="mt-[60px] grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((powerup, index) => (
          <article
            key={powerup.name}
            className="h2-fade-up h2-powerup-card relative overflow-hidden border border-[var(--h2-border)] bg-[color:var(--powerup-bg)] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[color:var(--powerup-border)]"
            style={
              {
                transitionDelay: `${index * 0.08}s`,
                "--powerup-border": powerup.colour,
                "--powerup-bg": toRgba(powerup.colour, 0.1),
              } as React.CSSProperties
            }
          >
            <Image src={powerup.icon} alt={powerup.name} height={40} width={100} />
            <h3 className="mb-2 font-[var(--h2-font-bebas)] text-[28px] tracking-[1px] font-semibold" style={{color: powerup.colour}}>{powerup.name}</h3>
            <p className="h2-desc-text text-[13px] leading-[1.6] text-[var(--h2-muted)]">{powerup.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

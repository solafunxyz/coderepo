import Image from "next/image";

type HeroProps = {
  playHref: string;
  xHref: string;
};

export const Hero = ({ playHref, xHref }: HeroProps) => {
  return (
    <section className="relative flex min-h-screen flex-col justify-center overflow-hidden px-6 pb-20 pt-32 md:px-12 md:pt-36" id="top">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at top right, rgba(0,255,255,.08), transparent 25%), radial-gradient(circle at bottom left, rgba(0,255,65,.06), transparent 25%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(rgba(0,255,255,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,.03) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-20 mix-blend-overlay"
        style={{
          background:
            "repeating-linear-gradient(to bottom, rgba(255,255,255,.02), rgba(255,255,255,.02) 1px, transparent 1px, transparent 4px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at center, rgba(0,255,255,.06), transparent 60%), linear-gradient(to left, transparent, rgba(3,7,18,.9))",
        }}
      />

      <div className="relative z-10 mb-7 flex items-center gap-3 font-[var(--h2-font-mono)] text-xs md:text-sm uppercase tracking-[4px] text-[var(--h2-cyan)]">
        <span className="inline-block h-px w-10 bg-[var(--h2-cyan)] opacity-50" />
        Speed of Light Army
      </div>

      <h1 className="relative z-10 font-[var(--h2-font-bebas)] text-[clamp(60px,12vw,165px)] leading-[0.9] tracking-[2px] text-[var(--h2-white)] font-bold">
        FLY
        <br />
        THE
        <br />
        <span 
          className="text-[var(--h2-green)]"
          style={{textShadow: "0 0 12px rgba(0,255,65,0.8), 0 0 40px rgba(0,255,65,0.22)"}}
        >
          CHART
        </span>
      </h1>

      <p className="relative z-10 h2-desc-text mt-10 max-w-4xl text-sm md:text-base leading-[1.7] text-[var(--h2-muted)]">
        <strong className="font-medium text-[var(--h2-white)]">SOLA</strong> is the first Flappy Bird-style game built on Solana&apos;s real daily
        price chart. Every pump. Every crash. Every wick since 2019 - now an obstacle you survive with your own hands.
      </p>

      <div className="relative z-10 mt-12 flex flex-wrap items-center gap-4">
        <span className="h2-cta-primary-wrap">
          <a
            href={playHref}
            rel="noreferrer"
            className="h2-cta-primary h2-cta-primary-section font-[var(--h2-font-mono)] text-xs md:text-base font-bold uppercase tracking-[2px] no-underline transition-all duration-200"
          >
            Play the Game
          </a>
        </span>
        <span className="h2-cta-secondary-wrap">
          <span className="h2-cta-secondary-border">
            <a
              href={xHref}
              target="_blank"
              rel="noreferrer"
              className="h2-cta-secondary px-9 py-[15px] font-[var(--h2-font-mono)] font-bold text-xs md:text-base uppercase tracking-[2px] no-underline"
            >
              @SOLAonSOLANA
            </a>
          </span>
        </span>
      </div>

      {/* <HeroChart /> */}
      <Image src="/Sol_Chart1.svg" height={400} width={800} alt="sol_chart" className="absolute -right-10 top-1/2 z-0 h-[70vh] w-[70%] -translate-y-1/2 opacity-30 hidden md:block"/>

      <div className="relative z-10 mt-8 inline-flex w-fit items-center gap-[10px] border border-[var(--h2-border)] px-5 py-3 font-[var(--h2-font-mono)] text-[10px] md:text-base uppercase tracking-[3px] text-[var(--h2-white)] md:absolute md:bottom-12 md:right-12 md:mt-0">
        <span className="h-1.5 w-1.5 animate-[h2-pulse_2s_infinite] rounded-full bg-[var(--h2-green)]" />
        Built on Solana
      </div>
    </section>
  );
};

type ArmyCTAProps = {
  playHref: string;
  xHref: string;
};

export const ArmyCTA = ({ playHref, xHref }: ArmyCTAProps) => {
  return (
    <section className="border-t border-[var(--h2-border)] bg-[var(--h2-dark2)] px-6 py-20 text-center md:px-12">
      <div className="mb-6 flex items-center justify-center gap-3 font-[var(--h2-font-mono)] text-sm md:text-sm uppercase tracking-[4px] text-[var(--h2-cyan)]">
        Join Up
        <span className="h-px w-20 bg-[var(--h2-cyan)] opacity-30" />
      </div>
      <h2 className="font-[var(--h2-font-bebas)] text-[clamp(60px,10vw,140px)] leading-none tracking-[2px] text-[var(--h2-white)] font-bold">
        JOIN THE
        <br />
        <span className="text-[var(--h2-green)]">ARMY.</span>
      </h2>
      <p className="h2-desc-text mx-auto mb-12 mt-6 max-w-3xl text-sm leading-[1.7] text-[var(--h2-muted)]">
        Six years of Solana history. Every pump. Every crash. Every comeback. Now it&apos;s your turn to fly through it all.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <span className="h2-cta-primary-wrap">
          <a
            href={playHref}
            rel="noreferrer"
            className="h2-cta-primary h2-cta-primary-section font-[var(--h2-font-mono)] font-bold text-[12px] md:text-base uppercase tracking-[2px] no-underline transition-all duration-200"
          >
            Play SOLA Now
          </a>
        </span>
        <span className="h2-cta-secondary-wrap">
          <span className="h2-cta-secondary-border">
            <a
              href={xHref}
              target="_blank"
              rel="noreferrer"
              className="h2-cta-secondary px-9 py-[15px] font-[var(--h2-font-mono)] font-bold text-[12px] md:text-base uppercase tracking-[2px] no-underline"
            >
              Follow @SOLAonSOLANA
            </a>
          </span>
        </span>
      </div>
    </section>
  );
};

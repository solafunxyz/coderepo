import type { Step } from "./content";

type HowItWorksProps = {
  steps: Step[];
};

export const HowItWorks = ({ steps }: HowItWorksProps) => {
  return (
    <section id="game" className="relative px-6 py-[80px] md:px-12">
      <div className="mb-6 flex items-center gap-3 font-[var(--h2-font-mono)] text-xs md:text-sm uppercase tracking-[4px] text-[var(--h2-cyan)]">
        How It Works
        <span className="h-px w-20 bg-[var(--h2-cyan)] opacity-30" />
      </div>
      <h2 className="mb-6 font-[var(--h2-font-bebas)] text-[clamp(48px,6vw,80px)] leading-none tracking-[2px] text-[var(--h2-white)] font-bold">
        THREE TAPS.
        <br />
        <span className="h2-outline">TOTAL</span> <span className="text-[var(--h2-green)]">WAR.</span>
      </h2>

      <div className="h2-fade-up mt-[60px] grid gap-4 lg:grid-cols-3">
        {steps.map((step, index) => (
          <div
            key={step.title}
            className="h2-step relative px-9 py-12 transition-colors duration-300 bg-[var(--h2-dark3)] border border-[var(--h2-cyan)]/5 hover:bg-[var(--h2-cyan)]/10"
            style={{ transitionDelay: `${index * 0.1}s` }}
          >
            <div className="pointer-events-none absolute right-6 top-5 font-[var(--h2-font-bebas)] text-[40px] md:text-[80px] leading-none text-[#00FFFF] opacity-10">
              {String(index + 1).padStart(2, "0")}
            </div>
            <div
              className="mb-6 flex h-12 w-12 items-center justify-center border border-[var(--h2-border-green)] text-[20px]"
              style={{ clipPath: "polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)" }}
            >
              {step.icon}
            </div>
            <h3 className="mb-3 font-[var(--h2-font-bebas)] text-xl md:text-[28px] tracking-[1px] text-[#FFF000]">{step.title}</h3>
            <p className="h2-desc-text text-xs md:text-[13px] leading-[1.7] text-[var(--h2-muted)]">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

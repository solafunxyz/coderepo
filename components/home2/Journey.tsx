import Image from "next/image";
import type { JourneyPoint as JourneyPointType } from "./content";

type JourneyProps = {
  points: JourneyPointType[];
};

export const Journey = ({ points }: JourneyProps) => {
  return (
    <section id="journey" className="relative border-y border-[var(--h2-border)] bg-[#060C23] px-6 md:px-12 py-20">
      <div className="mb-6 flex items-center gap-3 font-[var(--h2-font-mono)] text-xs md:text-sm uppercase tracking-[4px] text-[var(--h2-cyan)]">
        The Story
        <span className="h-px w-20 bg-[var(--h2-cyan)] opacity-30" />
      </div>
      <h2 className="mb-4 font-[var(--h2-font-bebas)] text-[clamp(48px,6vw,80px)] leading-none tracking-[2px] text-[var(--h2-white)] font-bold">
        6 YEARS.
        <br />
        <span className="text-[var(--h2-green)]">EVERY</span> CANDLE.
      </h2>

      <div className="mt-[60px] grid items-center gap-20 lg:grid-cols-2">
        <Image src="/Sol_Chart_Values.svg" alt="sol_chart" height={300} width={600} className="relative right-0 top-1/2 h-[50vh] w-auto -translate-y-1/2"/>

        <div className="h2-fade-up flex flex-col">
          {points.map((point) => (
            <div key={point.year} className="h2-journey-point flex flex-col md:flex-row items-start gap-6 border-b border-[var(--h2-border)] py-6 last:border-b-0">
              <div className="mt-[3px] min-w-[60px] font-[var(--h2-font-mono)] text-sm tracking-[2px] text-[var(--h2-cyan)]">{point.year}</div>
              <div>
                <h4 className="mb-1 text-3xl font-bold text-[var(--h2-white)]">{point.title}</h4>
                <p className="h2-desc-text text-[13px] leading-[1.5] text-[var(--h2-muted)]">{point.description}</p>
              </div>
              <div className="ml-auto min-w-20 text-right font-[var(--h2-font-bebas)] text-[32px] tracking-[1px]" style={{ color: point.color }}>
                {point.price}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

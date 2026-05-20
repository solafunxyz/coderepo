import Image from "next/image";
import type { TokenStat } from "./content";

type TokenProps = {
  stats: TokenStat[];
};

export const Token = ({ stats }: TokenProps) => {
  return (
    <section id="token" className="relative px-6 py-20 md:px-12">
      <div className="grid gap-16 lg:grid-cols-2 lg:items-stretch">
        {/* Left section */}
        <div className="flex h-full flex-col">
          <div className="mb-6 flex items-center gap-3 font-[var(--h2-font-mono)] text-xs md:text-sm uppercase tracking-[4px] text-[var(--h2-cyan)]">
            The Token
            <span className="h-px w-20 bg-[var(--h2-cyan)] opacity-30" />
          </div>
          <h2 className="font-[var(--h2-font-bebas)] text-[clamp(48px,6vw,80px)] leading-none tracking-[2px] text-[var(--h2-white)] font-bold">
            $SOLA
            <br />
            <span className="h2-outline">THE</span> <span className="text-[var(--h2-green)]">ARMY&apos;S</span>
            {/* <br /> */}{" "}
            <span className="h2-outline">TOKEN.</span>
          </h2>

          <p className="h2-desc-text mt-6 max-w-3xl text-sm leading-[1.7] text-[var(--h2-muted)]">
            Fair launch on pump.fun. No VCs. No insiders. No presale. The Speed of Light Army holds the chart - and now holds the
            token. Own it by surviving.
          </p>

          <div className="mt-10 grid gap-px border border-[var(--h2-border)] sm:mt-auto sm:grid-cols-2">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-[var(--h2-dark2)] px-6 py-8">
                <div className="mb-4 md:mb-6 font-[var(--h2-font-mono)] text-sm uppercase tracking-[2px] text-[var(--h2-muted)]">{stat.label}</div>
                <div className="mb-2 md:mb-4 font-[var(--h2-font-bebas)] font-bold text-[48px] leading-none tracking-[1px] text-[var(--h2-green)]">{stat.value}</div>
                <div className="text-base text-[var(--h2-white)]">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Right Section */}
        <div className="relative flex h-full flex-col items-center gap-8">
          <Image
            src="/Token Graphic.png"
            alt="SOLA token graphic"
            width={520}
            height={300}
            className="h-auto w-full max-w-[800px] object-contain"
            priority
          />

          <div className="relative flex h-[280px] w-full items-center justify-center sm:mt-auto sm:h-[320px]">
            <div className="h2-ring absolute h-[260px] w-[260px] rounded-full border border-[rgba(153,69,255,0.2)] sm:h-[300px] sm:w-[300px]" />
            <div className="h2-ring-reverse absolute h-[190px] w-[190px] rounded-full border border-[rgba(20,241,149,0.15)] sm:h-[220px] sm:w-[220px]" />
            <div className="h2-ring absolute h-[120px] w-[120px] rounded-full border border-[rgba(153,69,255,0.3)] sm:h-[140px] sm:w-[140px]" />
            <div className="relative z-[2] text-center">
              <div className="font-[var(--h2-font-bebas)] text-[60px] leading-none tracking-[4px] text-[var(--h2-green)] sm:text-[72px]">$SOLA</div>
              <div className="font-[var(--h2-font-mono)] text-[10px] uppercase tracking-[3px] text-[var(--h2-muted)]">Speed of Light Army</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

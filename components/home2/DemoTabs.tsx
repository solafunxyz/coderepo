import type { DemoVideo } from "./content";

type DemoTabsProps = {
  videos: DemoVideo[];
  activeTab: DemoVideo["id"];
  onTabChange: (tab: DemoVideo["id"]) => void;
};

export const DemoTabs = ({ videos, activeTab, onTabChange }: DemoTabsProps) => {
  return (
    <section id="demo" className="relative flex min-h-screen flex-col justify-center border-y border-[var(--h2-border)] bg-[#060C23] px-6 py-[80px] md:px-12">
      <div className="mb-6 flex items-center gap-3 font-[var(--h2-font-mono)] text-sm uppercase tracking-[4px] text-[var(--h2-cyan)]">
        Build Updates
        <span className="h-px w-20 bg-[var(--h2-cyan)] opacity-30" />
      </div>

      <div className="mb-12">
        <h2 className="font-[var(--h2-font-bebas)] text-[clamp(48px,6vw,80px)] leading-none tracking-[2px] text-[var(--h2-white)] font-bold">
          WATCH THE
          <br />
          <span className="text-[var(--h2-green)]">ARMY</span>{" "}
          {/* <br /> */}
          <span className="h2-outline">FLY.</span>
        </h2>
        <p className="pt-8 h2-desc-text max-w-4xl pb-2 text-sm leading-[1.7] text-[var(--h2-muted)]">
          Week-by-week build updates from the team. Watch SOLA go from idea to a fully playable on-chain game - live and in public.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap border-b border-[var(--h2-border)]">
        {videos.map((video) => {
          const active = video.id === activeTab;
          return (
            <button
              key={video.id}
              onClick={() => onTabChange(video.id)}
              className={`-mb-px border-b-2 bg-transparent px-6 py-3 font-[var(--h2-font-mono)] text-sm md:text-base uppercase tracking-[2px] transition-all duration-200 ${
                active ? "border-[var(--h2-green)] text-[var(--h2-green)]" : "border-transparent text-[var(--h2-muted)] hover:text-[var(--h2-white)]"
              }`}
              type="button"
            >
              {video.tabLabel}
            </button>
          );
        })}
      </div>

      {videos.map((video) => {
        const active = video.id === activeTab;
        return (
          <div key={video.id} className={active ? "block" : "hidden"}>
            <div className="relative aspect-[16/9] w-full overflow-hidden border border-[var(--h2-border)] bg-[var(--h2-card)]">
              {video.embedUrl ? (
                <iframe
                  src={video.embedUrl}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="block h-full w-full border-none"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[var(--h2-card)] text-center">
                  <div className="p-[60px]">
                    <div className="mb-3 font-[var(--h2-font-bebas)] text-[48px] tracking-[2px] text-[var(--h2-purple)]">{video.placeholderTitle}</div>
                    <div className="font-[var(--h2-font-mono)] text-[11px] uppercase tracking-[3px] text-[var(--h2-muted)]">{video.placeholderSubtitle}</div>
                  </div>
                </div>
              )}
              <span className="pointer-events-none absolute left-0 top-0 z-[2] h-6 w-6 border-l-2 border-t-2 border-[var(--h2-green)]" />
              <span className="pointer-events-none absolute bottom-0 right-0 z-[2] h-6 w-6 border-b-2 border-r-2 border-[var(--h2-purple)]" />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--h2-border)] pt-5">
              <div className="flex items-center gap-2 font-[var(--h2-font-mono)] text-[12px] uppercase tracking-[2px] text-[var(--h2-muted)]">
                <span className="h-1.5 w-1.5 animate-[h2-pulse_2s_infinite] rounded-full bg-[var(--h2-green)]" />
                {video.metaLabel}
              </div>
              <div className="flex flex-wrap gap-2">
                {video.badges.map((badge) => (
                  <span
                    key={badge}
                    className="border border-[var(--h2-border)] px-3.5 py-1.5 font-[var(--h2-font-mono)] text-[12px] uppercase tracking-[2px] text-[var(--h2-green)]"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

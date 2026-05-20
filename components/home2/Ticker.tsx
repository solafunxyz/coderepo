type TickerProps = {
  items: string[];
};

export const Ticker = ({ items }: TickerProps) => {
  return (
    <div
      className="relative overflow-hidden bg-cover bg-center bg-no-repeat py-3.5"
      style={{ backgroundImage: "url('/Red_Cyan_Green_%20Gradient.svg')" }}
    >
      <div className="flex whitespace-nowrap animate-[h2-ticker_30s_linear_infinite]">
        {items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="shrink-0 px-10 font-[var(--h2-font-mono)] text-sm md:text-base uppercase tracking-[3px] text-[rgba(8,8,20,0.8)]"
          >
            {item} <span className="font-medium text-[var(--h2-dark)]">⚡</span>
          </span>
        ))}
      </div>
    </div>
  );
};

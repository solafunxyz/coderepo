const FooterLink = ({
  href,
  label,
}: {
  href: string;
  label: string;
}) =>
  href ? (
    <a
      href={href}
      className="hover:text-white transition-colors hover:underline"
      target="_blank"
      rel="noreferrer noopener"
    >
      {label}
    </a>
  ) : (
    <span className="cursor-not-allowed text-gray-500">
      {label}
    </span>
  );

export const Footer = () => {
  const xUrl = process.env.NEXT_PUBLIC_X_URL?.trim() || "https://x.com/XRPArmy_World";
  const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_URL?.trim() || "";
  const chartUrl = process.env.NEXT_PUBLIC_CHART_URL?.trim() || "";

  return (
    <footer className="py-10 bg-black text-center border-t border-gray-800">
      <div className="container mx-auto px-4 flex flex-col gap-4">
        <p className="text-white font-bold text-lg">
          &copy; {new Date().getFullYear()} Speed of Light Army
        </p>

        <div className="flex justify-center gap-6 text-sol-green text-sm md:text-lg">
          <FooterLink href={xUrl} label="@XRPArmy_World" />
          <span>|</span>
          <FooterLink href={telegramUrl} label="Telegram" />
          <span>|</span>
          <FooterLink href={chartUrl} label="Chart" />
        </div>

        <p className="text-xs text-gray-600 mt-4 uppercase tracking-widest">
          Powered by SOL pumps since 20 | DYOR/NFA 🚀
        </p>
      </div>
    </footer>
  );
};

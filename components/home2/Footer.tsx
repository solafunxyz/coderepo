import Image from "next/image";

type FooterProps = {
  playHref: string;
  xHref: string;
};

export const Footer = ({ playHref, xHref }: FooterProps) => {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-6 border-t border-[var(--h2-border)] px-6 py-10 md:px-12">
      <div>
        <Image src="/logo.png" alt="SOLA logo" width={160} height={50} className="h-9 w-auto opacity-90" />
      </div>
      <ul className="flex list-none flex-wrap gap-8">
        <li>
          <a href={xHref} target="_blank" rel="noreferrer" className="h2-footer-link font-[var(--h2-font-mono)] text-sm uppercase tracking-[2px]">
            Twitter / X
          </a>
        </li>
        <li>
          <a href={playHref} target="_blank" rel="noreferrer" className="h2-footer-link font-[var(--h2-font-mono)] text-sm uppercase tracking-[2px]">
            Play Game
          </a>
        </li>
        <li>
          <a href="#token" className="h2-footer-link font-[var(--h2-font-mono)] text-sm uppercase tracking-[2px]">
            $SOLA Token
          </a>
        </li>
      </ul>
      <div className="font-[var(--h2-font-mono)] text-[10px] tracking-[1px] text-[var(--h2-muted)]">© 2026 SOLA - Speed of Light Army</div>
    </footer>
  );
};

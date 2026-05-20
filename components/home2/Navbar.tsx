import Image from "next/image";
import type { NavLink } from "./content";

type NavbarProps = {
  links: NavLink[];
  playHref: string;
  navSolidBorder: boolean;
};

export const Navbar = ({ links, playHref, navSolidBorder }: NavbarProps) => {
  return (
    <nav
      className="fixed inset-x-0 top-0 z-[100] flex items-center justify-between border-b bg-[rgba(8,8,20,0.8)] px-6 py-5 backdrop-blur-[20px] md:px-12"
      style={{ borderBottomColor: navSolidBorder ? "rgba(153,69,255,0.4)" : "#00FFFF" }}
    >
      <a href="#" className="no-underline" aria-label="SOLA home">
        <Image src="/logo.png" alt="SOLA logo" width={180} height={56} className="h-10 w-auto md:h-12" priority />
      </a>

      <ul className="hidden list-none items-center gap-10 lg:flex">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="h2-nav-link font-[var(--h2-font-mono)] text-[11px] md:text-[16px] uppercase tracking-[2px] no-underline transition-colors duration-200"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <span className="h2-cta-primary-wrap">
        <a
          href={playHref}
          rel="noreferrer"
          className="h2-cta-primary h2-cta-primary-nav font-[var(--h2-font-mono)] text-[11px] md:text-[16px] font-bold uppercase tracking-[2px] no-underline transition-all duration-200"
        >
          Play Now
        </a>
      </span>
    </nav>
  );
};

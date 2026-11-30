"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TopNav() {
  const path = usePathname();
  const music = path === "/" || path === "/music" || path.startsWith("/music/");
  return (
    <header className="cd-header">
      <div className="cd-header__inner cd-width">
        <Link className="cd-brand" href="/">
          <span className="cd-brand__mark" aria-hidden />
          <span>aTwoSaint</span>
        </Link>
        <nav aria-label="Main">
          <Link href="/" aria-current={path === "/" || path === "/music" ? "page" : undefined} data-active={music}>Music</Link>
          <Link href="/about" aria-current={path === "/about" ? "page" : undefined} data-active={path === "/about"}>About</Link>
        </nav>
      </div>
    </header>
  );
}

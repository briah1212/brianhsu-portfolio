"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PROFILE } from "@/content/profile";
import { Container } from "./Container";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="relative z-10">
      <Container className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3.5 pt-[22px]">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-[20px] font-bold"
        >
          <img
            src="/site/mascot-small.webp"
            alt=""
            width={40}
            height={37}
            className="h-[37px] w-10 object-contain"
          />
          {PROFILE.name}
        </Link>
        <nav aria-label="Main" className="-ml-3 flex flex-wrap gap-0.5">
          {LINKS.map(({ href, label }) => {
            const current = isCurrent(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`rounded-full px-[15px] py-3 text-[15px] ${
                  current ? "bg-navy font-semibold text-white" : "font-medium"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </Container>
    </header>
  );
}

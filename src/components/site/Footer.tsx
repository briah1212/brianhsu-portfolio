import Link from "next/link";
import { CONTACT } from "@/content/profile";
import { Container } from "./Container";

const LINK = "py-3 text-[15px] underline";

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <Container className="flex flex-wrap items-center justify-between gap-6 pb-11 pt-[52px]">
        <div className="flex flex-col gap-1.5">
          <div className="font-display text-[30px] font-bold">Say hi.</div>
          <a
            href={`mailto:${CONTACT.email}`}
            className="py-2.5 text-[18px] text-sun underline"
          >
            {CONTACT.email}
          </a>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap gap-5">
            <a href={CONTACT.github.url} className={LINK}>
              GitHub
            </a>
            <a href={CONTACT.linkedin.url} className={LINK}>
              LinkedIn
            </a>
            <Link href="/contact" className={LINK}>
              Contact
            </Link>
          </div>
          <div className="text-[13px] text-sky">
            Laptop model by Jonas Silva, CC BY 4.0
          </div>
        </div>
      </Container>
    </footer>
  );
}

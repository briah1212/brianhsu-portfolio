import Image from "next/image";
import { Container } from "@/components/site/Container";
import { Icon } from "@/components/site/Icon";
import { CONTACT, PROFILE } from "@/content/profile";
import { pageMetadata } from "@/lib/siteMetadata";

const INTRO = `Email is the best way to reach me. I'm in ${PROFILE.location}.`;

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact",
  description: INTRO,
});

const LINKS = [
  { label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  {
    label: "LinkedIn",
    value: CONTACT.linkedin.handle,
    href: CONTACT.linkedin.url,
  },
  { label: "GitHub", value: CONTACT.github.handle, href: CONTACT.github.url },
];

export default function ContactPage() {
  return (
    <Container className="flex flex-wrap items-center gap-14 pb-24 pt-10">
      <div className="flex min-w-0 flex-[999_1_320px] flex-col gap-[22px]">
        <h1 className="animate-pop text-[clamp(44px,6vw,72px)]">Contact</h1>
        <p className="animate-pop text-[20px] [animation-delay:80ms]">
          {INTRO}
        </p>
        <ul className="flex max-w-[620px] animate-pop flex-col gap-5 pt-2 [animation-delay:160ms]">
          {LINKS.map(({ label, value, href }) => (
            <li key={label}>
              <a
                href={href}
                className="press flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-panel border-2 border-navy bg-white px-7 py-[22px] shadow-button"
              >
                <span className="text-[15px] font-semibold text-label">
                  {label}
                </span>
                <span className="inline-flex items-center gap-3 text-[18px] font-semibold wrap-anywhere">
                  {value}
                  <Icon name="arrow" size={18} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Image
        src="/site/phone-booth.webp"
        alt="Me on the phone in a red phone booth in London"
        width={1000}
        height={1525}
        sizes="360px"
        preload
        className="mx-auto h-auto w-[360px] max-w-full animate-pop drop-shadow-[0_6px_0_var(--color-navy)] [animation-delay:160ms]"
      />
    </Container>
  );
}

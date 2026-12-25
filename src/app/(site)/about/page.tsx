import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/site/Button";
import { Container } from "@/components/site/Container";
import { Timeline } from "@/components/site/Timeline";
import { CONTACT, EXPERIENCES, PROFILE, SKILLS } from "@/content/profile";

export const metadata: Metadata = {
  title: "About",
  description: PROFILE.about.lead,
};

const SECTION_TITLE = "text-[clamp(34px,4vw,44px)]";

export default function AboutPage() {
  return (
    <Container className="flex flex-col gap-20 pb-24 pt-10">
      <div className="flex flex-wrap items-center gap-14">
        <div className="flex min-w-0 flex-[999_1_320px] flex-col items-start gap-[22px]">
          <h1 className="animate-pop text-[clamp(44px,6vw,72px)]">About</h1>
          <p className="max-w-[34em] animate-pop text-[21px] [animation-delay:80ms]">
            {PROFILE.about.lead}
          </p>
          <p className="max-w-[38em] animate-pop text-[18px] [animation-delay:80ms]">
            {PROFILE.about.story}
          </p>
          <Button href={CONTACT.resume} icon="file">
            Resume (PDF)
          </Button>
        </div>
        <div className="relative max-w-[380px] flex-[1_1_280px]">
          <Image
            src="/site/headshot.webp"
            alt={PROFILE.name}
            width={1000}
            height={1500}
            sizes="380px"
            preload
            className="aspect-[4/5] w-full rounded-[28px] border-2 border-navy object-cover object-[50%_45%] shadow-photo"
          />
          <Image
            src="/site/mascot.webp"
            alt=""
            width={600}
            height={596}
            sizes="124px"
            className="absolute -bottom-[34px] -right-4 h-auto w-[124px] animate-bob"
          />
        </div>
      </div>

      <section className="flex flex-col gap-[26px]">
        <h2 className={SECTION_TITLE}>Experience</h2>
        <Timeline jobs={EXPERIENCES} />
      </section>

      <div className="flex flex-wrap gap-x-[72px] gap-y-12">
        <section className="flex flex-[1_1_300px] flex-col gap-4">
          <h2 className={SECTION_TITLE}>Education</h2>
          <div className="text-[20px] font-semibold">
            {PROFILE.education.school}
          </div>
          <p className="max-w-[34em] text-[17px]">{PROFILE.education.degree}</p>
        </section>
        <section className="flex flex-[1_1_300px] flex-col gap-5">
          <h2 className={SECTION_TITLE}>Skills</h2>
          <ul className="flex flex-wrap gap-x-3 gap-y-3.5">
            {SKILLS.map((skill) => (
              <li
                key={skill}
                className="rounded-full border-2 border-navy bg-white px-[19px] py-2.5 text-[16px] font-semibold shadow-chip"
              >
                {skill}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Container>
  );
}

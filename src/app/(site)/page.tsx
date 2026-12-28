import { Button } from "@/components/site/Button";
import { Container } from "@/components/site/Container";
import { Eyebrow } from "@/components/site/Eyebrow";
import { HomeLife } from "@/components/site/home/HomeLife";
import { Builder, Idler, Typer } from "@/components/site/home/LittleGuy";
import { Street } from "@/components/site/home/Street";
import { LaptopHero } from "@/components/site/laptop/LaptopHero";
import { ProjectCard } from "@/components/site/ProjectCard";
import { PROFILE } from "@/content/profile";
import { FEATURED_PROJECTS } from "@/content/projects";
import { pageMetadata } from "@/lib/siteMetadata";
import "./home.css";

const SECTION_TITLE = "text-[clamp(36px,4vw,48px)]";

export const metadata = pageMetadata({ path: "/" });

export default function HomePage() {
  return (
    <>
      <div data-home="hero" className="home-hero">
        <Street />
        {/* On a phone the cab passes under the last button, with him on it. */}
        <Container className="flex min-h-[721px] flex-wrap items-center gap-10 pb-[72px] pt-6 max-md:pb-[142px]">
          <div
            data-home="words"
            className="relative z-[3] flex min-w-0 flex-[1_1_320px] flex-col items-start gap-6"
          >
            <div className="animate-pop">
              <Eyebrow>
                {PROFILE.role}, {PROFILE.location}
              </Eyebrow>
            </div>
            <h1 className="animate-pop text-[clamp(44px,6vw,76px)]">
              Hi, I&apos;m {PROFILE.name}.
            </h1>
            <p className="max-w-[30em] animate-pop text-[19px] [animation-delay:80ms]">
              {PROFILE.intro}
            </p>
            <div className="flex animate-pop flex-wrap gap-3.5 [animation-delay:160ms]">
              <Button href="/projects">See projects</Button>
              <Button href="/about" tone="plain" icon={null}>
                About me
              </Button>
            </div>
          </div>
          <div className="relative z-[2] flex min-w-0 flex-[1.35_1_320px] flex-col items-center gap-3.5">
            <LaptopHero />
          </div>
        </Container>
      </div>

      {/* In front of the street, whose wheels go below the line. */}
      <section className="relative z-[4] border-y-2 border-navy bg-white">
        <Container className="flex flex-col gap-9 pb-[84px] pt-[72px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="relative max-sm:pr-14">
              <h2 className={SECTION_TITLE}>Projects</h2>
              <Builder />
            </div>
            <Button href="/projects" tone="plain">
              All projects
            </Button>
          </div>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-7 gap-y-[30px]">
            {FEATURED_PROJECTS.map((project) => (
              <li key={project.slug} className="rise flex">
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="flex flex-wrap items-center gap-12 pb-[88px] pt-20">
        <Typer />
        <section className="rise flex min-w-0 flex-[999_1_300px] flex-col items-start gap-5">
          <h2 className={SECTION_TITLE}>About</h2>
          <p className="max-w-[36em] text-[19px]">{PROFILE.blurb}</p>
          <Button href="/about" tone="plain">
            More about me
          </Button>
        </section>
      </Container>
      <Idler />
      <HomeLife />
    </>
  );
}

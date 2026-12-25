import { Button } from "@/components/site/Button";
import { Eyebrow } from "@/components/site/Eyebrow";

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-6 px-8 pb-24 pt-10">
      <Eyebrow>Data engineer, New York</Eyebrow>
      <h1 className="text-[clamp(44px,6vw,76px)]">Hi, I&rsquo;m Brian Hsu.</h1>
      <Button href="/mac">Open the Mac</Button>
    </div>
  );
}

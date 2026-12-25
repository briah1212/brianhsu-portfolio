import { Button } from "@/components/site/Button";
import { Container } from "@/components/site/Container";
import { Mascot } from "@/components/site/Mascot";

export default function NotFound() {
  return (
    <Container className="flex flex-wrap items-center gap-14 pb-24 pt-10">
      <div className="flex min-w-0 flex-[999_1_320px] flex-col items-start gap-[22px]">
        <h1 className="animate-pop text-[clamp(44px,6vw,72px)]">
          Page not found
        </h1>
        <p className="animate-pop text-[20px] [animation-delay:80ms]">
          There is nothing at this address. The link may be old or mistyped.
        </p>
        <div className="flex animate-pop flex-wrap gap-3.5 pt-2 [animation-delay:160ms]">
          <Button href="/" icon="back">
            Back to Home
          </Button>
          <Button href="/projects" tone="plain">
            See projects
          </Button>
        </div>
      </div>
      <Mascot size={300} />
    </Container>
  );
}

import { Panel } from "./Panel";

const TONES = ["bg-sky", "bg-sun", "bg-lake", "bg-sun"];

interface NumberedSectionProps {
  number: number;
  title: string;
  children: React.ReactNode;
}

export function NumberedSection({
  number,
  title,
  children,
}: NumberedSectionProps) {
  return (
    <Panel
      as="section"
      className="rise flex flex-wrap gap-x-12 gap-y-4 px-[clamp(24px,3vw,40px)] py-9"
    >
      <div className="flex flex-[1_1_240px] items-start gap-4">
        <span
          aria-hidden="true"
          className={`inline-flex size-11 flex-none items-center justify-center rounded-full border-2 border-navy font-display text-[20px] font-bold shadow-chip ${TONES[(number - 1) % TONES.length]}`}
        >
          {number}
        </span>
        <h2 className="pt-1 text-[30px] leading-[1.2]">{title}</h2>
      </div>
      <p className="min-w-0 max-w-[38em] flex-[3_1_300px] text-[18px] leading-[1.65]">
        {children}
      </p>
    </Panel>
  );
}

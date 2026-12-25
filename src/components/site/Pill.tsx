interface PillProps {
  children: React.ReactNode;
  tone?: "sun" | "mist";
  className?: string;
}

/** A small outlined label with no shadow: a tag or a date. */
export function Pill({ children, tone = "mist", className = "" }: PillProps) {
  return (
    <span
      className={`inline-block rounded-full border-2 border-navy font-semibold ${
        tone === "sun" ? "bg-sun" : "bg-mist"
      } ${className}`}
    >
      {children}
    </span>
  );
}

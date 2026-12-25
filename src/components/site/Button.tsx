import Link from "next/link";
import { Icon, type IconName } from "./Icon";

interface ButtonProps {
  /** Without one, it is a button that submits its form. */
  href?: string;
  children: React.ReactNode;
  tone?: "primary" | "plain";
  icon?: IconName | null;
}

/** The large pill link. A back arrow goes before the label, any other icon after. */
export function Button({
  href,
  children,
  tone = "primary",
  icon = "arrow",
}: ButtonProps) {
  const className = `press inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full border-2 border-navy px-[30px] py-3 text-[17px] font-semibold shadow-button ${
    tone === "primary" ? "bg-lake" : "bg-white"
  }`;
  const content = (
    <>
      {icon === "back" && <Icon name="back" />}
      {children}
      {icon && icon !== "back" && <Icon name={icon} />}
    </>
  );

  if (!href) {
    return (
      <button type="submit" className={className}>
        {content}
      </button>
    );
  }

  // Files are served from public/, outside the router.
  return href.endsWith(".pdf") ? (
    <a href={href} className={className}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

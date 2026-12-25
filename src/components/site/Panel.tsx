interface PanelProps {
  children: React.ReactNode;
  as?: "div" | "section" | "li";
  className?: string;
}

/** The white box with a thick outline and a solid shadow. */
export function Panel({
  children,
  as: Tag = "div",
  className = "",
}: PanelProps) {
  return (
    <Tag
      className={`rounded-panel border-2 border-navy bg-white shadow-panel ${className}`}
    >
      {children}
    </Tag>
  );
}

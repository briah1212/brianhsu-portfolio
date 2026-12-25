/** The small yellow label above a page title. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="self-start rounded-full border-2 border-navy bg-sun px-4 py-[7px] text-[15px] font-semibold shadow-chip">
      {children}
    </div>
  );
}

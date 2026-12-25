import { Monitor } from "lucide-react";
import { PROFILE } from "@/content/profile";
import { MenuModal } from "./MenuModal";

const TECH_STACK = [
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "Framer Motion",
  "Zustand",
];

export function AboutModal(props: { open: boolean; onClose: () => void }) {
  return (
    <MenuModal
      {...props}
      title="About This Site"
      closeLabel="OK"
      className="menu-modal-about"
      icon={
        <div className="menu-modal-about-icon" aria-hidden>
          <Monitor size={48} strokeWidth={1.5} />
        </div>
      }
    >
      <p className="menu-modal-body">
        A macOS-inspired interactive portfolio built to showcase software
        engineering, systems work, and research.
      </p>
      <div className="menu-modal-tech">
        {TECH_STACK.map((tech) => (
          <span key={tech} className="menu-modal-tech-pill">
            {tech}
          </span>
        ))}
      </div>
      <p className="menu-modal-footer">
        {PROFILE.name} - {PROFILE.role}
      </p>
      {/* FRED's terms ask for these words and the link. */}
      <p className="-mt-3 mb-4 text-[10px]/[14px] text-(--menu-bar-fg-muted)">
        This product uses the{" "}
        <a
          href="https://fred.stlouisfed.org/docs/api/terms_of_use.html"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          FRED® API
        </a>{" "}
        but is not endorsed or certified by the Federal Reserve Bank of St.
        Louis.
      </p>
    </MenuModal>
  );
}

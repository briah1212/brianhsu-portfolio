"use client";

import { useEffect, useId, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface MenuModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Above the title. */
  icon?: ReactNode;
  closeLabel: string;
  className?: string;
  children: ReactNode;
}

/** A sheet the menu bar opens over the whole desktop. */
export function MenuModal({
  open,
  onClose,
  title,
  icon,
  closeLabel,
  className = "",
  children,
}: MenuModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="menu-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onPointerDown={onClose}
        >
          <motion.div
            className={`menu-modal ${className}`}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onPointerDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            {icon}
            <h2 id={titleId} className="menu-modal-title">
              {title}
            </h2>
            {children}
            <button
              type="button"
              className="menu-modal-close"
              onClick={onClose}
              autoFocus
            >
              {closeLabel}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

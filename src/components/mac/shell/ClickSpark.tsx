"use client";

import { useEffect, useRef } from "react";

interface ClickSparkProps {
  sparkColor: string;
  sparkSize: number;
  sparkRadius: number;
  sparkCount: number;
  /** In milliseconds. */
  duration: number;
  children: React.ReactNode;
}

/**
 * A few sparks where someone clicks, after React Bits' <ClickSpark />. They are drawn on a small canvas that
 * moves to the click: one as large as the desktop would slow down whatever the
 * click started.
 */
export function ClickSpark({
  sparkColor,
  sparkSize,
  sparkRadius,
  sparkCount,
  duration,
  children,
}: ClickSparkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const reach = sparkRadius + sparkSize + 2;

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const { left, top } = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - left - reach;
    const y = event.clientY - top - reach;
    canvas.style.transform = `translate(${x}px, ${y}px)`;
    const ratio = globalThis.devicePixelRatio || 1;
    canvas.width = canvas.height = Math.ceil(2 * reach * ratio);
    context.scale(ratio, ratio);
    context.translate(reach, reach);
    context.strokeStyle = sparkColor;
    context.lineWidth = 2;

    const start = performance.now();
    const draw = (now: number) => {
      context.clearRect(-reach, -reach, 2 * reach, 2 * reach);
      const time = Math.max(0, now - start) / duration;
      if (time >= 1) return;
      const eased = time * (2 - time);
      const from = eased * sparkRadius;
      const to = from + sparkSize * (1 - eased);
      context.beginPath();
      for (let spark = 0; spark < sparkCount; spark++) {
        const angle = (2 * Math.PI * spark) / sparkCount;
        context.moveTo(from * Math.cos(angle), from * Math.sin(angle));
        context.lineTo(to * Math.cos(angle), to * Math.sin(angle));
      }
      context.stroke();
      frameRef.current = requestAnimationFrame(draw);
    };
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(draw);
  };

  return (
    <div
      style={{ position: "relative", width: "100%", height: "100%" }}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        width={1}
        height={1}
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 2 * reach,
          height: 2 * reach,
          // It answers the pointer, so nothing may cover it.
          zIndex: 99999,
          pointerEvents: "none",
        }}
      />
      {children}
    </div>
  );
}

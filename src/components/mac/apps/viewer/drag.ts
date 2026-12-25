/** Follows the pointer from a press until it lets go, and says how far it is
 * from where it started. */
export function followDrag(
  { currentTarget, clientX, clientY, pointerId }: React.PointerEvent<Element>,
  onMove: (dx: number, dy: number) => void,
  onEnd?: () => void,
): void {
  const stop = new AbortController();
  const { signal } = stop;
  const end = () => {
    stop.abort();
    onEnd?.();
  };
  currentTarget.setPointerCapture(pointerId);
  currentTarget.addEventListener(
    "pointermove",
    (event) => {
      const { clientX: x, clientY: y } = event as PointerEvent;
      onMove(x - clientX, y - clientY);
    },
    { signal },
  );
  currentTarget.addEventListener("pointerup", end, { signal });
  currentTarget.addEventListener("pointercancel", end, { signal });
}

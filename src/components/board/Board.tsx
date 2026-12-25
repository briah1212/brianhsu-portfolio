import type { BoardSpec } from "@/content/boards";
import { BoardCanvas } from "./BoardCanvas";
import { BoardViewer } from "./BoardViewer";
import { layoutBoard } from "./layout";

interface BoardProps {
  /** The project's name. */
  name: string;
  spec: BoardSpec;
}

/** A project's board: a picture of one section that opens to the full board. */
export function Board({ name, spec }: BoardProps) {
  const layout = layoutBoard(spec);
  return (
    <BoardViewer
      name={name}
      bounds={layout.bounds}
      sections={layout.frames.map(({ frame, x, y, width, height }) => ({
        title: frame.title,
        x,
        y,
        width,
        height,
      }))}
    >
      <BoardCanvas layout={layout} />
    </BoardViewer>
  );
}

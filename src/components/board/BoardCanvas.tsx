import { Icon } from "@/components/site/Icon";
import type {
  BoardCard,
  BoardFill,
  BoardImage,
  BoardItem,
  BoardPoint,
  BoardText,
} from "@/content/boards";
import { BOARD_ART } from "./art";
import {
  arrowPoints,
  type BoardLayout,
  type PlacedFrame,
  type PlacedLink,
  TITLE_HEIGHT,
} from "./layout";

const FILLS: Record<BoardFill, string> = {
  white: "bg-white",
  mist: "bg-mist",
  sky: "bg-sky",
  lake: "bg-lake",
  sun: "bg-sun",
  navy: "bg-navy text-white",
};

const TEXT_STYLES: Record<NonNullable<BoardText["style"]>, string> = {
  title: "font-display font-bold leading-[1.15] tracking-[-0.01em] text-navy",
  label: "font-semibold leading-[1.45] text-label",
  strong: "font-semibold leading-[1.45] text-navy",
  medium: "font-medium leading-[1.45] text-navy",
};

const place = (item: {
  x: number;
  y: number;
  width: number;
  height?: number;
}) => ({
  left: item.x,
  top: item.y,
  width: item.width,
  height: item.height,
});

/**
 * Draws a whole board at 100%. It renders at build time, so the board's text
 * is real text in the page. BoardViewer moves and zooms it.
 */
export function BoardCanvas({ layout }: { layout: BoardLayout }) {
  return (
    <>
      <svg
        className="board-links absolute left-0 top-0 size-px overflow-visible"
        aria-hidden="true"
      >
        {layout.links.map((link) => (
          <Arrow key={link.text} points={link.points} strokeWidth={6} />
        ))}
      </svg>
      {layout.frames.map((placed, index) => (
        <Frame key={placed.frame.title} placed={placed} index={index} />
      ))}
      {layout.links.map((link) => (
        <LinkTag key={link.text} link={link} />
      ))}
    </>
  );
}

function Frame({ placed, index }: { placed: PlacedFrame; index: number }) {
  const { frame } = placed;
  return (
    <section
      aria-label={frame.title}
      data-board-frame={index}
      className="absolute"
      style={place(placed)}
    >
      <button
        type="button"
        data-go-to-frame={index}
        className="absolute left-0 flex h-[72px] items-center gap-[18px] whitespace-nowrap pr-3 font-display text-[46px] font-bold tracking-[-0.01em]"
        style={{ top: -TITLE_HEIGHT }}
      >
        <span
          aria-hidden="true"
          className="flex size-[60px] items-center justify-center rounded-full border-2 border-navy bg-sun text-[30px] tracking-normal shadow-pill"
        >
          {index + 1}
        </span>
        {frame.title}
      </button>
      <div className="absolute inset-0 rounded-[32px] border-2 border-navy bg-white shadow-photo" />
      {frame.items.map(
        (item, i) => item.kind === "band" && <Item key={i} item={item} />,
      )}
      <svg className="absolute left-0 top-0 size-px overflow-visible">
        {frame.arrows?.map((arrow, i) => (
          <Arrow
            key={i}
            points={arrowPoints(arrow, frame.items)}
            label={arrow.label}
            dashed={arrow.dashed}
            plain={"plain" in arrow && arrow.plain}
          />
        ))}
      </svg>
      {frame.items.map(
        (item, i) => item.kind !== "band" && <Item key={i} item={item} />,
      )}
    </section>
  );
}

function Item({ item }: { item: BoardItem }) {
  switch (item.kind) {
    case "card":
      return <Card card={item} />;
    case "note":
      return (
        <div
          data-board-item="note"
          className={`absolute flex items-center text-pretty rounded-[6px_6px_30px_6px] border-2 border-navy px-8 py-7 font-medium leading-[1.4] ${FILLS[item.fill]}`}
          style={{
            ...place(item),
            fontSize: item.size,
            rotate: item.tilt ? `${item.tilt}deg` : undefined,
          }}
        >
          <span>{item.text}</span>
        </div>
      );
    case "text":
      return (
        <div
          data-board-item="text"
          className={`absolute text-pretty ${item.centered ? "text-center" : ""} ${
            item.style ? TEXT_STYLES[item.style] : "leading-[1.45] text-ink"
          }`}
          style={{ ...place(item), fontSize: item.size }}
        >
          {item.text}
        </div>
      );
    case "image":
      return <Picture image={item} />;
    case "band":
      return (
        <div
          data-board-item="band"
          className="absolute rounded-3xl bg-mist px-8 py-[26px] text-[20px] font-semibold leading-[1.45] text-label"
          style={place(item)}
        >
          {item.label}
        </div>
      );
    case "bar":
      return (
        <div
          aria-hidden="true"
          data-board-item="bar"
          className={`absolute rounded-md border-2 border-navy ${FILLS[item.fill]}`}
          style={place(item)}
        />
      );
    case "shape":
      return (
        <div
          data-board-item="shape"
          className={`absolute flex items-center justify-center border-2 border-navy font-display font-bold ${
            item.dashed ? "border-dashed" : ""
          } ${item.round ? "rounded-full shadow-button" : "rounded-[14px]"} ${FILLS[item.fill]}`}
          style={{ ...place(item), fontSize: item.size }}
        >
          {item.text}
        </div>
      );
    case "plot":
      return (
        <div
          data-board-item="plot"
          className="absolute flex items-center justify-center rounded-2xl border-2 border-navy bg-mist"
          style={place(item)}
        >
          <svg
            role="img"
            aria-label={item.label}
            width={item.width - 50}
            viewBox="0 0 440 130"
            fill="none"
            strokeWidth={3.5}
            strokeLinejoin="round"
            className="stroke-navy"
          >
            <path d={item.path} />
          </svg>
        </div>
      );
    case "art": {
      const Art = BOARD_ART[item.art];
      return (
        <div
          role="img"
          aria-label={item.label}
          data-board-item="art"
          className="absolute"
          style={place(item)}
        >
          <Art />
        </div>
      );
    }
  }
}

function Card({ card }: { card: BoardCard }) {
  const { fill = "white", titleSize = 23, bodySize = 18 } = card;
  return (
    <div
      data-board-item="card"
      className={`absolute flex items-center gap-5 rounded-[20px] border-2 border-navy px-7 py-[18px] ${
        card.dashed ? "border-dashed" : "shadow-button"
      } ${card.centered ? "justify-center text-center" : ""} ${FILLS[fill]}`}
      style={place(card)}
    >
      {card.icon && (
        <span
          className={`flex size-[46px] flex-none items-center justify-center rounded-[14px] border-2 border-navy ${
            fill === "white" ? "bg-mist" : "bg-white"
          }`}
        >
          <Icon name={card.icon} size={24} />
        </span>
      )}
      <span className="min-w-0">
        <b
          className="block font-display font-bold leading-[1.2]"
          style={{ fontSize: titleSize }}
        >
          {card.title}
        </b>
        {card.body && (
          <span
            className={`mt-[7px] block text-pretty leading-[1.42] ${
              fill === "navy" ? "text-sky" : "text-ink"
            }`}
            style={{ fontSize: bodySize }}
          >
            {card.body}
          </span>
        )}
      </span>
    </div>
  );
}

function Picture({ image }: { image: BoardImage }) {
  return (
    <>
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        draggable={false}
        data-board-item="image"
        className={`absolute max-w-none border-2 border-navy ${
          image.contain ? "object-contain" : "object-cover"
        } ${image.black ? "bg-black" : "bg-white"}`}
        style={{
          ...place(image),
          padding: image.padding,
          borderRadius: image.radius ?? 16,
          objectPosition: image.position,
        }}
      />
      {image.caption && (
        <div
          data-board-item="text"
          className="absolute text-pretty text-[19px] leading-[1.45] text-ink"
          style={{
            left: image.x,
            top: image.y + image.height + 14,
            width: image.width,
          }}
        >
          {image.caption}
        </div>
      )}
    </>
  );
}

function LinkTag({ link }: { link: PlacedLink }) {
  const width = link.text.length * 12 + 44;
  return (
    <div
      role="img"
      aria-label={link.label}
      className="board-links absolute flex h-12 items-center justify-center whitespace-nowrap rounded-full border-2 border-navy bg-sun text-[20px] font-semibold"
      style={{ left: link.tag[0] - width / 2, top: link.tag[1] - 24, width }}
    >
      {link.text}
    </div>
  );
}

interface ArrowProps {
  points: readonly BoardPoint[];
  label?: string;
  strokeWidth?: number;
  dashed?: boolean;
  /** A line with no arrowhead. */
  plain?: boolean;
}

/** Straight segments. The head stops 1px short of what it points at. */
function Arrow({ points, label, strokeWidth = 3, dashed, plain }: ArrowProps) {
  const [endX, endY] = points[points.length - 1];
  const [lastX, lastY] = points[points.length - 2];
  const dirX = Math.sign(endX - lastX);
  const dirY = Math.sign(endY - lastY);
  /** A point behind the tip, and to the side of it. */
  const at = (back: number, side: number) =>
    `${endX - dirX * back + dirY * side} ${endY - dirY * back + dirX * side}`;

  const line = points.map((point) => point.join(" "));
  if (!plain) line[line.length - 1] = at(1 + 2 * strokeWidth, 0);
  const headLength = 1 + 4 * strokeWidth;
  const headWidth = 2 * strokeWidth;

  return (
    <g
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
    >
      <path
        d={`M${line.join("L")}`}
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? "9 9" : undefined}
        className="stroke-navy"
      />
      {!plain && (
        <path
          d={`M${at(1, 0)}L${at(headLength, headWidth)}L${at(headLength, -headWidth)}Z`}
          className="fill-navy"
        />
      )}
    </g>
  );
}

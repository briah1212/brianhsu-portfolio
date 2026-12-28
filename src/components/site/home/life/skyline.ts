/**
 * The skyline behind the hero: three rows of flat buildings, the palest at the
 * back. The same width always gives the same city.
 */

/** How tall a building can be at `x` before something on the page covers it. */
export type RoomAt = (x: number) => number;

export const SKYLINE_HEIGHT = 330;

interface Row {
  name: "far" | "middle" | "near";
  width: readonly [number, number];
  height: readonly [number, number];
  gap: readonly [number, number];
  /** How many of its windows light up at night. The far row has none. */
  lit: number | null;
}

const ROWS: readonly Row[] = [
  { name: "far", width: [26, 50], height: [120, 230], gap: [4, 26], lit: null },
  { name: "middle", width: [24, 44], height: [70, 130], gap: [2, 2], lit: 0.3 },
  { name: "near", width: [30, 58], height: [34, 66], gap: [2, 2], lit: 0.5 },
];
const WINDOW = { width: 3.8, height: 5.4, gapX: 5.2, gapY: 7 };
const WALL = { side: 5, top: 7, foot: 6 };
/** The windows come on in this many turns. */
const TURNS = 14;
const SEED = 863;

export interface CityRow {
  name: Row["name"];
  walls: string;
  windows: string;
  /** The windows that light up, by turn. */
  lit: string[];
}

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const round = (value: number) => +value.toFixed(1);
const box = (x: number, y: number, width: number, height: number) =>
  `M${round(x)} ${round(y)}h${round(width)}v${round(height)}h${round(-width)}z`;

/** The least room anywhere along a building. */
function roomFor(roomAt: RoomAt, x: number, width: number) {
  const places = Array.from({ length: 7 }, (_, i) =>
    roomAt(x + (width * i) / 6),
  );
  return Math.min(...places);
}

export function buildCity(width: number, roomAt: RoomAt): CityRow[] {
  const random = createRandom(SEED);
  const between = ([least, most]: readonly [number, number]) =>
    least + (most - least) * random();

  return ROWS.map(({ name, lit, ...sizes }) => {
    const row: CityRow = {
      name,
      walls: "",
      windows: "",
      lit: Array<string>(TURNS).fill(""),
    };
    const addWindows = (x: number, y: number, wide: number, tall: number) => {
      const stepX = WINDOW.width + WINDOW.gapX;
      const stepY = WINDOW.height + WINDOW.gapY;
      const columns = Math.floor((wide - WALL.side * 2 + WINDOW.gapX) / stepX);
      const floors = Math.floor(
        (tall - WALL.top - WALL.foot + WINDOW.gapY) / stepY,
      );
      const left = x + (wide - columns * stepX + WINDOW.gapX) / 2;
      for (let floor = 0; floor < floors; floor++) {
        for (let column = 0; column < columns; column++) {
          const pane = box(
            left + column * stepX,
            y + WALL.top + floor * stepY,
            WINDOW.width,
            WINDOW.height,
          );
          if (random() < (lit ?? 0)) {
            row.lit[Math.floor(random() * TURNS)] += pane;
          }
          row.windows += pane;
        }
      }
    };

    let x = -between([5, 30]);
    while (x < width) {
      const wide = between(sizes.width);
      const tall =
        Math.min(roomFor(roomAt, x, wide) - 2, between(sizes.height)) *
        between([0.86, 1]);
      const y = SKYLINE_HEIGHT - tall;
      row.walls += box(x, y, wide, tall);
      if (random() < 0.3) {
        row.walls += box(x + wide * 0.22, y - 8, wide * 0.56, 9);
      }
      if (lit !== null) addWindows(x, y, wide, tall);
      x += wide + (lit === null ? between(sizes.gap) : sizes.gap[0]);
    }
    return row;
  });
}

export function drawCity(width: number, rows: readonly CityRow[]): string {
  const paths = rows.map(({ name, walls, windows, lit }) => {
    const lights = lit.map(
      (d, turn) =>
        `<path class="home-window" style="--turn:${turn}" d="${d}"/>`,
    );
    return `<path class="home-row-${name}" d="${walls}"/><path class="home-pane" d="${windows}"/>${lights.join("")}`;
  });
  return `<svg viewBox="0 0 ${width} ${SKYLINE_HEIGHT}" width="${width}" height="${SKYLINE_HEIGHT}">${paths.join("")}</svg>`;
}

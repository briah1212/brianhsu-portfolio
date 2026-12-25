import { arrow, arrowAlong, card, image, note, text, title } from "./items";
import type { BoardSpec } from "./types";

export const clipboardManagerBoard: BoardSpec = {
  links: ["so I built", "the first bug", "now"],
  rows: [
    {
      height: 1040,
      frames: [
        {
          title: "The problem",
          width: 880,
          items: [
            title(
              [64, 64, 752],
              44,
              "A Mac only keeps the last thing you copied. I wanted the last thousand.",
            ),
            note(
              [64, 272, 356, 230],
              "sky",
              "It runs on one laptop, with no account and no sync.",
              { tilt: -1 },
            ),
            note(
              [460, 272, 356, 230],
              "sun",
              "I press a shortcut, then a number, and it pastes.",
              { tilt: 1 },
            ),
            note(
              [64, 566, 752, 150],
              "sky",
              "Password managers mark their copies as private, so the app skips those.",
              { size: 25, tilt: 0.4 },
            ),
            card([64, 826, 150, 110], "Cmd", "", {
              titleSize: 31,
              centered: true,
            }),
            card([238, 826, 170, 110], "Shift", "", {
              titleSize: 31,
              centered: true,
            }),
            card([432, 826, 110, 110], "V", "", {
              titleSize: 31,
              centered: true,
            }),
            text([570, 864, 64], 24, "then", {
              style: "strong",
              centered: true,
            }),
            card([662, 826, 110, 110], "3", "", {
              fill: "sun",
              titleSize: 35,
              centered: true,
            }),
          ],
        },
        {
          title: "How it works",
          width: 1880,
          items: [
            card([64, 64, 366, 190], "Any app", "I press Cmd+C", {
              id: "any-app",
              icon: "copy",
              titleSize: 26,
              bodySize: 21,
            }),
            card(
              [526, 64, 366, 190],
              "Watcher",
              "Checks for new copies on a timer, since macOS won't tell it",
              { id: "watcher", fill: "sun", titleSize: 26, bodySize: 21 },
            ),
            card(
              [988, 64, 366, 190],
              "Store",
              "Keeps the last 1,000 copies, in SwiftData",
              {
                id: "store",
                icon: "db",
                fill: "sun",
                titleSize: 26,
                bodySize: 21,
              },
            ),
            card(
              [1450, 64, 366, 190],
              "Image files",
              "Saved separately, and only read when needed",
              { id: "image-files", titleSize: 26, bodySize: 21 },
            ),
            card([64, 425, 366, 190], "Shortcut", "Cmd+Shift+V, from any app", {
              id: "shortcut",
              icon: "keys",
              titleSize: 26,
              bodySize: 21,
            }),
            card(
              [526, 425, 366, 190],
              "Picker",
              "A small floating window. Press 1 to 9.",
              { id: "picker", fill: "sun", titleSize: 26, bodySize: 21 },
            ),
            card(
              [988, 425, 366, 190],
              "Paste",
              "Puts the copy back and presses Cmd+V for me",
              { id: "paste", fill: "sun", titleSize: 26, bodySize: 21 },
            ),
            card(
              [1450, 425, 366, 190],
              "The app I was in",
              "Gets its focus back first",
              { id: "the-app-i", icon: "laptop", titleSize: 26, bodySize: 21 },
            ),
            card(
              [526, 786, 366, 190],
              "Full history",
              "Search, filters and a preview, grouped by day",
              { id: "full-history", titleSize: 26, bodySize: 21 },
            ),
            card(
              [988, 786, 366, 190],
              "AI search",
              'Type / and describe it, like "that link about maps"',
              {
                id: "ai-search",
                icon: "search",
                fill: "sun",
                titleSize: 26,
                bodySize: 21,
              },
            ),
            text([733, 684, 140], 21, "press O", { style: "strong" }),
            text(
              [1450, 836, 366],
              22,
              "If the AI search fails, it goes back to plain search.",
            ),
          ],
          arrows: [
            arrow("any-app", "watcher", "From any app to the watcher"),
            arrow("watcher", "store", "From the watcher to the store"),
            arrow("store", "image-files", "From the store to image files"),
            arrow("shortcut", "picker", "From the shortcut to the picker"),
            arrow("picker", "paste", "From the picker to paste"),
            arrow("paste", "the-app-i", "From paste to the app I was in"),
            arrowAlong(
              [
                [1171, 254],
                [1171, 340],
                [709, 340],
                [709, 425],
              ],
              "From the store to the picker",
            ),
            arrow(
              "picker",
              "full-history",
              "From the picker to full history, with the O key",
            ),
            arrow(
              "full-history",
              "ai-search",
              "From full history to AI search",
            ),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "The number keys didn't work",
          width: 1000,
          items: [
            note(
              [64, 64, 872, 140],
              "sky",
              "The picker opened and I pressed 3, but the 3 went into the app behind it.",
              { id: "the-picker-opened", size: 28 },
            ),
            card(
              [64, 268, 872, 180],
              "First try: bring the app to the front",
              "Only the active app gets key presses. I needed this, but it didn't fix it.",
              { id: "first-try-bring", titleSize: 29, bodySize: 24 },
            ),
            card(
              [64, 512, 872, 180],
              "Second try: focus the list",
              "SwiftUI tracks focus on its own. I needed this too, and it still didn't fix it.",
              { id: "second-try-focus", titleSize: 29, bodySize: 24 },
            ),
            card(
              [64, 756, 872, 180],
              "What it was",
              "macOS asks a window if it can take key presses, and a borderless floating one says no. I changed that answer and added a test.",
              { id: "what-it-was", fill: "sun", titleSize: 29, bodySize: 24 },
            ),
          ],
          arrows: [
            arrow("the-picker-opened", "first-try-bring", "then"),
            arrow("first-try-bring", "second-try-focus", "then"),
            arrow("second-try-focus", "what-it-was", "then"),
          ],
        },
        {
          title: "The app",
          width: 1760,
          items: [
            image(
              [64, 64, 620, 531],
              "/projects/clipboard-manager/c_picker.webp",
              "The picker window with numbered copies",
              { contain: true, radius: 20 },
            ),
            title([64, 643, 620], 32, "The picker"),
            text([64, 697, 620], 24, "Opens over whatever app I am in."),
            image(
              [756, 64, 940, 655],
              "/projects/clipboard-manager/c_history.webp",
              "The full history window",
              { contain: true, radius: 18 },
            ),
            title([756, 767, 940], 32, "The full history"),
            text(
              [756, 821, 940],
              24,
              "Search, filters and a preview, grouped by day.",
            ),
            text([64, 896, 620], 22, "Both windows show sample copies."),
          ],
        },
      ],
    },
  ],
};

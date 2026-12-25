import {
  arrow,
  arrowAlong,
  art,
  card,
  image,
  note,
  text,
  title,
} from "./items";
import type { BoardSpec } from "./types";

export const docketBoard: BoardSpec = {
  links: ["so I made", "choices", "the result"],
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
              "My to-do list is a text file that my AI agents and I both edit.",
            ),
            note(
              [64, 232, 356, 250],
              "sky",
              "Agents are fine with a plain file. For me it was a wall of text.",
              { tilt: -1 },
            ),
            note(
              [460, 232, 356, 250],
              "sun",
              "A separate to-do app means two copies of my list, and they'd stop matching.",
              { tilt: 1 },
            ),
            note(
              [64, 546, 752, 146],
              "sun",
              "So I put a board on top of the file. It has no database.",
              { size: 27, tilt: -0.4 },
            ),
            text([64, 752, 752], 20, "What the file looks like", {
              style: "label",
            }),
            art(
              [64, 798, 752, 178],
              "docket-file",
              "Two lines of TODO.md. You: Print the conference poster. Agent: Replay the last ride log.",
            ),
          ],
        },
        {
          title: "How it works",
          width: 1880,
          items: [
            card([64, 190, 340, 200], "Me", "Drag a card or plan a day", {
              id: "me",
              icon: "user",
              titleSize: 28,
              bodySize: 22,
            }),
            card(
              [500, 190, 360, 200],
              "The board",
              "React and TypeScript, in the browser",
              {
                id: "the-board",
                icon: "laptop",
                fill: "sun",
                titleSize: 28,
                bodySize: 22,
              },
            ),
            card(
              [956, 190, 360, 200],
              "Small server",
              "Plain Python, running on my Mac",
              {
                id: "small-server",
                icon: "server",
                fill: "sun",
                titleSize: 28,
                bodySize: 22,
              },
            ),
            card(
              [1436, 150, 380, 280],
              "TODO.md",
              "The only copy of the list",
              { id: "todomd", fill: "navy", titleSize: 36, bodySize: 23 },
            ),
            card([956, 640, 360, 200], "AI agents", "Edit the file directly", {
              icon: "code",
              titleSize: 28,
              bodySize: 22,
            }),
            card([1586, 640, 230, 200], "GitHub", "Syncs in seconds", {
              titleSize: 28,
              bodySize: 22,
              centered: true,
            }),
            card(
              [500, 640, 360, 200],
              "Google Calendar",
              "Read only, so meetings block out time",
              { icon: "clock", titleSize: 28, bodySize: 22 },
            ),
            note(
              [64, 640, 340, 200],
              "sky",
              "The board checks the file every few seconds, so agent edits show up.",
              { size: 22, tilt: -1 },
            ),
            text(
              [64, 928, 1600],
              22,
              "The server only listens on my own machine.",
              { style: "strong" },
            ),
          ],
          arrows: [
            arrow("me", "the-board", "From me to the board"),
            arrow("the-board", "small-server", "From the board to the server"),
            arrow("small-server", "todomd", "From the server to TODO.md"),
            arrowAlong(
              [
                [1316, 740],
                [1516, 740],
                [1516, 431],
              ],
              "From AI agents to TODO.md",
            ),
            arrowAlong(
              [
                [1701, 430],
                [1701, 640],
              ],
              "From TODO.md to GitHub",
            ),
            arrowAlong(
              [
                [860, 740],
                [908, 740],
                [908, 346],
                [956, 346],
              ],
              "From Google Calendar to the server",
            ),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "Decisions",
          width: 1128,
          items: [
            note(
              [64, 64, 440, 248],
              "sky",
              "Should the board have a database?",
              { id: "should-the-board", size: 28 },
            ),
            card(
              [574, 64, 490, 248],
              "No. The agents already use the file, and a second copy would get out of date.",
              "",
              { id: "no-the-agents", fill: "sun", titleSize: 26 },
            ),
            note(
              [64, 376, 440, 248],
              "sky",
              "Should tasks get a status field?",
              { id: "should-tasks-get", size: 28 },
            ),
            card(
              [574, 376, 490, 248],
              "No. Each line already starts with You, Agent or On hold, so those are the columns.",
              "",
              { id: "no-each-line", titleSize: 26 },
            ),
            note(
              [64, 688, 440, 248],
              "sky",
              "What if an agent and I edit the same line?",
              { id: "what-if-an", size: 28 },
            ),
            card(
              [574, 688, 490, 248],
              "Docket reads the file again before it saves. If the line changed, it stops and refreshes.",
              "",
              { id: "docket-reads-the", titleSize: 26 },
            ),
          ],
          arrows: [
            arrow("should-the-board", "no-the-agents", "answer"),
            arrow("should-tasks-get", "no-each-line", "answer"),
            arrow("what-if-an", "docket-reads-the", "answer"),
          ],
        },
        {
          title: "The board",
          width: 1632,
          items: [
            image(
              [64, 64, 752, 354],
              "/projects/docket/d_board2.webp",
              "Docket board with You, Agent and On hold columns",
              { caption: "Shown with sample tasks.", position: "top left" },
            ),
            title([64, 530, 752], 32, "The columns show whose turn it is."),
            card(
              [64, 636, 752, 130],
              "I drag a card to another column",
              "One word changes in the file",
              { fill: "sun", titleSize: 26, bodySize: 22 },
            ),
            card(
              [64, 806, 752, 130],
              "I mark something done",
              "It asks what happened, then files it with the date",
              { titleSize: 26, bodySize: 22 },
            ),
            image(
              [916, 64, 652, 408],
              "/projects/docket/d_day.webp",
              "Docket day view with a lane for me and one for agents",
              { position: "top left" },
            ),
            title(
              [916, 520, 652],
              30,
              "I get one lane in the calendar and my agents get another.",
            ),
            card(
              [916, 636, 652, 130],
              "Me",
              "One thing at a time, in the hours I have free",
              { fill: "sun", titleSize: 25, bodySize: 21 },
            ),
            card(
              [916, 806, 652, 130],
              "Agents",
              "Several can run at the same time",
              { fill: "sky", titleSize: 25, bodySize: 21 },
            ),
          ],
        },
      ],
    },
  ],
};

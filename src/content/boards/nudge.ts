import {
  arrow,
  art,
  arrowAlong,
  band,
  card,
  line,
  note,
  text,
  title,
} from "./items";
import type { BoardSpec } from "./types";

export const nudgeBoard: BoardSpec = {
  links: ["so I made", "real rides", "what I see"],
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
              43,
              "I ride with earbuds in, and I was tired of checking a maps app for my stop.",
            ),
            note(
              [64, 272, 356, 310],
              "sun",
              "There's no GPS underground, and cell service comes and goes.",
              { tilt: -1 },
            ),
            note(
              [460, 272, 356, 310],
              "sky",
              "With earbuds in, I can't hear the train announcements.",
              { tilt: 1 },
            ),
            note(
              [64, 646, 356, 330],
              "sky",
              "If an alert is late, I miss my stop. When Nudge isn't sure, it goes early.",
              { tilt: 1 },
            ),
            note(
              [460, 646, 356, 330],
              "sun",
              "GPS, motion and the schedule can each be wrong, so Nudge uses all of them.",
              { tilt: -1 },
            ),
          ],
        },
        {
          title: "How it works",
          width: 1880,
          items: [
            card(
              [64, 64, 450, 116],
              "Motion",
              "How the phone sways, every 2 seconds",
              { icon: "wave" },
            ),
            card(
              [64, 223, 450, 116],
              "Schedule",
              "How long each run usually takes",
              { icon: "clock" },
            ),
            card([64, 382, 450, 116], "GPS", "Exact, but only above ground", {
              icon: "pin",
            }),
            card(
              [64, 541, 450, 116],
              "Station Wi-Fi",
              "Which station I am at",
              { icon: "wifi" },
            ),
            card(
              [64, 700, 450, 116],
              "Live MTA data",
              "Where the trains are, every 30 seconds",
              { icon: "train" },
            ),
            card([64, 859, 450, 116], "Me", "I can tap the stop I am at", {
              icon: "tap",
            }),
            card(
              [672, 340, 430, 360],
              "Particle filter",
              "Keeps many guesses of where the train is: waiting, at a station, or between two. Each signal makes some guesses more likely.",
              { fill: "sun", titleSize: 31, bodySize: 22 },
            ),
            band([1220, 64, 596, 690], "When it speaks up", "alerts"),
            card(
              [1252, 132, 532, 126],
              "Next stop",
              "60% sure the train left the stop before mine",
              { fill: "sun" },
            ),
            card(
              [1252, 284, 532, 126],
              "Get off now",
              "70% sure the train is at my stop",
              { fill: "sun" },
            ),
            card(
              [1252, 436, 532, 126],
              "Safety net",
              "Not sure and nearly out of time: alert anyway, and say it is a guess",
            ),
            card(
              [1252, 588, 532, 126],
              "Missed stop",
              "The train kept going 25 seconds past my stop",
            ),
            card(
              [1252, 840, 532, 136],
              "What I get",
              "A chime, a few spoken words and a strong buzz",
              { id: "what-i-get", fill: "navy" },
            ),
            text(
              [672, 744, 430],
              20,
              "It is plain TypeScript with no phone code in it, so I can test it on simulated rides.",
            ),
          ],
          arrows: [
            line([514, 122], [592, 122]),
            line([514, 281], [592, 281]),
            line([514, 440], [592, 440]),
            line([514, 599], [592, 599]),
            line([514, 758], [592, 758]),
            line([514, 917], [592, 917]),
            line([592, 122], [592, 917]),
            arrowAlong(
              [
                [592, 520],
                [672, 520],
              ],
              "From all six signals to the particle filter",
            ),
            arrowAlong(
              [
                [1102, 520],
                [1219, 520],
              ],
              "From the particle filter to the alert rules",
            ),
            arrow("alerts", "what-i-get", "From the alert rules to what I get"),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "What real rides changed",
          width: 1360,
          items: [
            text([64, 56, 556], 22, "What went wrong", { style: "label" }),
            text([740, 56, 556], 22, "What I changed", { style: "label" }),
            note(
              [64, 112, 556, 240],
              "sky",
              "On a train, Nudge thought I was standing still. The sway barely changes how hard the phone shakes.",
              { id: "train", size: 26 },
            ),
            card(
              [740, 112, 556, 240],
              "Look at the direction of the shake too.",
              "",
              { id: "direction", titleSize: 28 },
            ),
            note(
              [64, 404, 556, 240],
              "sky",
              "In a car, it thought I was driving at every red light. The idling engine shook the phone as hard as the road.",
              { id: "car", size: 26 },
            ),
            card(
              [740, 404, 556, 240],
              "Filter out the fast engine vibration and keep the slow sway.",
              "",
              { id: "filter", titleSize: 28 },
            ),
            note(
              [64, 696, 556, 240],
              "sky",
              "On a platform I sway too, so it thought the train had left. It ran 2 to 3 stops behind.",
              { id: "platform", size: 26 },
            ),
            card(
              [740, 696, 556, 240],
              "If station Wi-Fi disagrees, move a fifth of the guesses to that station.",
              "",
              { id: "wifi", titleSize: 28 },
            ),
          ],
          arrows: [
            arrow("train", "direction", "which led to"),
            arrow("car", "filter", "which led to"),
            arrow("platform", "wifi", "which led to"),
          ],
        },
        {
          title: "The app",
          width: 1400,
          items: [
            art([64, 64, 256, 548], "nudge-routes", "Nudge route list"),
            title([64, 652, 400], 27, "Pick a trip"),
            text([64, 696, 400], 21, "It shows where to change trains."),
            art([500, 64, 256, 548], "nudge-ride", "Nudge ride screen"),
            title([500, 652, 400], 27, "Put it away"),
            text([500, 696, 400], 21, "The screen can stay off."),
            art([936, 64, 256, 548], "nudge-alert", "Nudge alert"),
            title([936, 652, 400], 27, "Get the alert"),
            text(
              [936, 696, 400],
              21,
              "One stop early, by voice and vibration.",
            ),
            card(
              [64, 820, 1272, 116],
              "The trip shown here",
              "Grand Army Plaza to Bedford Av, changing at 14 St-Union Sq",
              { fill: "mist", icon: "train" },
            ),
          ],
        },
      ],
    },
  ],
};

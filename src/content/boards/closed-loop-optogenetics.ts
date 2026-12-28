import {
  arrow,
  arrowAlong,
  bar,
  card,
  image,
  note,
  text,
  title,
} from "./items";
import type { BoardSpec } from "./types";

export const optogeneticsBoard: BoardSpec = {
  links: ["so it needs", "my part", "the goal"],
  rows: [
    {
      height: 1040,
      frames: [
        {
          title: "The idea",
          width: 880,
          items: [
            title(
              [64, 64, 752],
              44,
              "Spot a movement as it happens, and turn the light on before it ends.",
            ),
            card(
              [64, 280, 752, 160],
              "Open loop",
              "The light runs on a timer, no matter what the animal does.",
              { id: "open-loop", icon: "clock", titleSize: 28, bodySize: 22 },
            ),
            card(
              [64, 512, 752, 160],
              "Closed loop",
              "The light reacts to what the animal is doing.",
              {
                id: "closed-loop",
                icon: "bolt",
                fill: "sun",
                titleSize: 28,
                bodySize: 22,
              },
            ),
            note(
              [64, 752, 752, 224],
              "sky",
              "So a computer has to find the paw in every video frame, before the reach is over.",
              { size: 27, tilt: -0.6 },
            ),
          ],
          arrows: [arrow("open-loop", "closed-loop", "instead of")],
        },
        {
          title: "The loop",
          width: 1880,
          items: [
            image(
              [64, 80, 440, 330],
              "/projects/closed-loop-optogenetics/o_reach.webp",
              "Video frame of a rodent in the reaching box",
              { id: "video-frame-of", position: "60% 50%" },
            ),
            card(
              [720, 125, 440, 240],
              "Camera",
              "160 frames a second, set up to capture the digits of the paw",
              { id: "camera", icon: "cam", titleSize: 29, bodySize: 22 },
            ),
            card(
              [1376, 125, 440, 240],
              "Jetson Nano",
              "A small computer right next to the rig",
              { id: "jetson-nano", icon: "chip", titleSize: 29, bodySize: 22 },
            ),
            card(
              [1376, 690, 440, 250],
              "DeepLabCut-Live",
              "Finds the digits in each new frame, using a model I trained",
              {
                id: "deeplabcutlive",
                icon: "eye",
                fill: "sun",
                titleSize: 29,
                bodySize: 22,
              },
            ),
            card([720, 690, 440, 250], "Decide", "Is it time for the light?", {
              id: "decide",
              icon: "code",
              titleSize: 29,
              bodySize: 22,
              dashed: true,
            }),
            card(
              [64, 690, 440, 250],
              "Light",
              "A pulse through the fiber while the rat is still reaching",
              { id: "light", fill: "navy", titleSize: 29, bodySize: 22 },
            ),
            text([320, 534, 300], 23, "and again", { style: "strong" }),
            note(
              [720, 460, 440, 136],
              "sky",
              "The goal was to finish the whole loop in 10 ms.",
              { size: 25, tilt: -1 },
            ),
          ],
          arrows: [
            arrow("video-frame-of", "camera", "From the reach to the camera"),
            arrow(
              "camera",
              "jetson-nano",
              "From the camera to the Jetson Nano",
            ),
            arrow(
              "jetson-nano",
              "deeplabcutlive",
              "From the Jetson Nano to DeepLabCut-Live",
            ),
            arrow(
              "deeplabcutlive",
              "decide",
              "From DeepLabCut-Live to the decision",
            ),
            arrow("decide", "light", "From the decision to the light"),
            arrowAlong(
              [
                [284, 690],
                [284, 411],
              ],
              "From the light back to the reach",
            ),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "What I did",
          width: 1240,
          items: [
            card(
              [64, 64, 1112, 248],
              "The computer",
              "I set up DeepLabCut-Live on a Jetson Nano to analyze video in real time.",
              { icon: "chip", titleSize: 34, bodySize: 26 },
            ),
            card(
              [64, 376, 1112, 248],
              "The camera",
              "I set it up to capture the digits of the paw.",
              { icon: "cam", titleSize: 34, bodySize: 26 },
            ),
            card(
              [64, 688, 1112, 248],
              "The model",
              "I trained a pose model that needs no markers on the animal, starting from a network that already knew images.",
              { icon: "eye", titleSize: 34, bodySize: 26 },
            ),
          ],
        },
        {
          title: "The 10 ms goal",
          width: 1520,
          items: [
            title(
              [64, 64, 1392],
              40,
              "At 160 frames a second, there's a new frame every 6.25 ms.",
            ),
            bar([64, 196, 860, 110], "sky"),
            bar([934, 196, 522, 110], "lake"),
            text([64, 322, 700], 24, "Frame 1: 6.25 ms", { style: "strong" }),
            text([934, 322, 500], 24, "Frame 2 starts", { style: "strong" }),
            bar([64, 424, 1392, 110], "sun"),
            text([104, 457, 1200], 30, "Goal: camera to decision in 10 ms", {
              style: "strong",
            }),
            text(
              [64, 582, 1392],
              27,
              "So the answer for one frame has to be ready before the third one arrives. Reading the frame, finding the paw and deciding all have to fit in that time.",
            ),
            note([64, 776, 1392, 160], "white", "10 ms is what I aimed for.", {
              size: 28,
            }),
          ],
        },
      ],
    },
  ],
};

import { arrow, card, image, note, text, title } from "./items";
import type { BoardSpec } from "./types";

export const ratPoseBoard: BoardSpec = {
  links: ["the steps", "what broke", "then"],
  rows: [
    {
      height: 1040,
      frames: [
        {
          title: "The question",
          width: 880,
          items: [
            title(
              [64, 64, 752],
              44,
              "What does dopamine do while a rat reaches for food?",
            ),
            image(
              [64, 224, 440, 350],
              "/projects/3d-rat-pose/l_faces.webp",
              "A rat at the reaching slot, seen from the front and both sides",
              { caption: "The task is to reach for one pellet." },
            ),
            note(
              [552, 224, 264, 350],
              "sun",
              "Dopamine matters for movement. With Parkinson's, movement breaks down.",
              { size: 23, tilt: 1 },
            ),
            note(
              [64, 700, 752, 276],
              "sky",
              "To compare movement with dopamine, the lab needs the movement in 3D for every frame, split into pieces with names.",
              { size: 27, tilt: -0.6 },
            ),
          ],
        },
        {
          title: "The pipeline",
          width: 1880,
          items: [
            image(
              [64, 64, 520, 250],
              "/projects/3d-rat-pose/l_rig2.webp",
              "Three cameras around the box",
              { id: "three-cameras-around", contain: true, padding: 14 },
            ),
            card(
              [64, 338, 520, 128],
              "Film",
              "Three cameras around the box, in sync",
              { titleSize: 25, bodySize: 20 },
            ),
            image(
              [680, 64, 520, 250],
              "/projects/3d-rat-pose/l_charuco.webp",
              "A calibration board held in the box",
              { id: "a-calibration-board" },
            ),
            card(
              [680, 338, 520, 128],
              "Calibrate",
              "A printed board shows where each camera is",
              { titleSize: 25, bodySize: 20 },
            ),
            image(
              [1296, 64, 520, 250],
              "/projects/3d-rat-pose/l_dlc.webp",
              "Tracked points along a rat",
              { id: "tracked-points-along" },
            ),
            card(
              [1296, 338, 520, 128],
              "Find the body",
              "DeepLabCut marks points on the rat in each view",
              { id: "find-the-body", titleSize: 25, bodySize: 20 },
            ),
            image(
              [1296, 574, 520, 250],
              "/projects/3d-rat-pose/l_skel.webp",
              "A 3D skeleton of the rat",
              { id: "a-3d-skeleton", contain: true, padding: 14 },
            ),
            card(
              [1296, 848, 520, 128],
              "Go to 3D",
              "Anipose combines the views and filters the points",
              { titleSize: 25, bodySize: 20 },
            ),
            image(
              [680, 574, 520, 250],
              "/projects/3d-rat-pose/l_seq2.webp",
              "Colored bands of behavior over time",
              { id: "colored-bands-of", contain: true, padding: 18 },
            ),
            card(
              [680, 848, 520, 128],
              "Name the moves",
              'Keypoint-MoSeq splits the motion into short "syllables"',
              { titleSize: 25, bodySize: 20 },
            ),
            note(
              [64, 574, 520, 250],
              "sun",
              "Next: predict the dopamine signal from the behavior around it.",
              { id: "next-predict-the", size: 26 },
            ),
            card(
              [64, 848, 520, 128],
              "Compare with dopamine",
              "Match the syllables to the dLight signal. I didn't finish this before I left.",
              { fill: "sun", titleSize: 25, bodySize: 20, dashed: true },
            ),
          ],
          arrows: [
            arrow(
              "three-cameras-around",
              "a-calibration-board",
              "From Film to Calibrate",
            ),
            arrow(
              "a-calibration-board",
              "tracked-points-along",
              "From Calibrate to Find the body",
            ),
            arrow(
              "find-the-body",
              "a-3d-skeleton",
              "From Find the body to Go to 3D",
            ),
            arrow(
              "a-3d-skeleton",
              "colored-bands-of",
              "From Go to 3D to Name the moves",
            ),
            arrow(
              "colored-bands-of",
              "next-predict-the",
              "From Name the moves to Compare with dopamine",
              { dashed: true },
            ),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "What I debugged",
          width: 1000,
          items: [
            note(
              [64, 64, 400, 250],
              "sky",
              "If calibration is off, every 3D point after it is off too.",
              { id: "if-calibration-is", size: 26 },
            ),
            card(
              [536, 64, 400, 250],
              "Take it apart",
              "I split up Anipose's calibration function to get the board points out.",
              { id: "take-it-apart", titleSize: 26, bodySize: 21 },
            ),
            image(
              [536, 382, 400, 330],
              "/projects/3d-rat-pose/l_board.webp",
              "3D plot of the board corners lying on one plane",
              { id: "3d-plot-of", contain: true, padding: 12 },
            ),
            text(
              [64, 430, 400],
              26,
              "Then I plotted those points. The board is flat, so the points should be too.",
              { style: "medium" },
            ),
            card(
              [64, 772, 872, 164],
              "Also fixed",
              "Anipose was running on the CPU, it misread camera names, and a pandas update broke the filter step.",
              { fill: "mist", titleSize: 25, bodySize: 21 },
            ),
          ],
          arrows: [
            arrow("if-calibration-is", "take-it-apart", "so"),
            arrow("take-it-apart", "3d-plot-of", "then plot"),
          ],
        },
        {
          title: "What came out",
          width: 1760,
          items: [
            image(
              [64, 64, 752, 222],
              "/projects/3d-rat-pose/l_repro.webp",
              "3D points drawn back onto two camera views",
              { caption: "The 3D points drawn back onto two camera views." },
            ),
            image(
              [64, 372, 752, 236],
              "/projects/3d-rat-pose/l_track.webp",
              "Position of each tracked point over 400 frames",
              {
                caption: "Every tracked point over 400 frames.",
                contain: true,
                padding: 10,
              },
            ),
            image(
              [64, 694, 752, 200],
              "/projects/3d-rat-pose/l_pcs.webp",
              "Ten principal movements of the skeleton",
              {
                caption: "The ten main ways the body moves, from PCA.",
                contain: true,
                padding: 14,
              },
            ),
            image(
              [904, 64, 792, 676],
              "/projects/3d-rat-pose/hl_poster.webp",
              "Research poster: Correlating Markerless 3D Pose Estimation of Discrete Rat Behavior with Striatal Dopamine",
            ),
            image(
              [904, 780, 156, 156],
              "/projects/3d-rat-pose/l_photo.webp",
              "Brian next to the poster",
              { position: "20% 32%" },
            ),
            title([1100, 776, 596], 28, "Presented August 1, 2024"),
            text(
              [1100, 822, 596],
              21,
              "We could rebuild the movement in 3D. Matching it to dopamine was still ongoing. Supported by the Magnificent Michigan fellowship.",
            ),
          ],
        },
      ],
    },
  ],
};

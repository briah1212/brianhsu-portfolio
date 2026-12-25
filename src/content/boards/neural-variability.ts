import {
  arrow,
  arrowAlong,
  band,
  bar,
  card,
  image,
  note,
  plot,
  text,
  title,
} from "./items";
import type { BoardSpec } from "./types";

/** One voxel over time, before and after the noise is taken out. */
const NOISY =
  "M0 47L7 76L15 71L22 94L29 101L37 65L44 64L51 122L59 81L66 76L73 125L81 82L88 101L95 68L103 72L110 30L117 57L125 67L132 38L139 50L147 43L154 1L161 51L169 43L176 28L183 15L191 81L198 61L205 86L213 105L220 100L227 120L235 88L242 119L249 95L257 129L264 122L271 63L279 61L286 60L293 105L301 60L308 66L315 36L323 44L330 30L337 23L345 38L352 37L359 61L367 48L374 70L381 71L389 87L396 73L403 45L411 101L418 115L425 117L433 99L440 112";
const CLEAN =
  "M0 65L7 73L15 80L22 87L29 92L37 96L44 98L51 99L59 98L66 95L73 90L81 84L88 77L95 70L103 62L110 55L117 48L125 41L132 36L139 33L147 31L154 31L161 33L169 37L176 42L183 48L191 55L198 63L205 71L213 78L220 85L227 91L235 95L242 98L249 99L257 98L264 96L271 92L279 86L286 80L293 72L301 64L308 57L315 49L323 43L330 38L337 34L345 32L352 31L359 33L367 36L374 40L381 46L389 53L396 61L403 68L411 76L418 83L425 89L433 94L440 97";

export const neuralVariabilityBoard: BoardSpec = {
  links: ["the steps", "the messy part", "results"],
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
              "Does a person's brain signal vary less as they get older?",
            ),
            note(
              [64, 256, 752, 220],
              "sky",
              "Earlier studies compared young people with older people. Those two groups differ in more than age.",
              { id: "earlier-studies-compared", size: 26, tilt: 0.5 },
            ),
            note(
              [64, 552, 752, 172],
              "sun",
              "So we compared each person with themselves, 3 to 5 years later.",
              { id: "so-we-compared", size: 27, tilt: -0.5 },
            ),
            card(
              [64, 800, 752, 176],
              "The data",
              "59 older adults from the MiND study, each scanned twice",
              { icon: "user", fill: "mist", titleSize: 27, bodySize: 22 },
            ),
          ],
          arrows: [arrow("earlier-studies-compared", "so-we-compared", "so")],
        },
        {
          title: "From scan to answer",
          width: 1880,
          items: [
            plot([64, 64, 520, 250], NOISY, "A noisy signal"),
            card(
              [64, 338, 520, 128],
              "Scan",
              "8 minutes of resting fMRI on a 3T scanner",
              { titleSize: 25, bodySize: 20 },
            ),
            image(
              [680, 64, 520, 250],
              "/projects/neural-variability/p_ica.webp",
              "Brain slices of one component",
              { id: "brain-slices-of", contain: true, black: true },
            ),
            card(
              [680, 338, 520, 128],
              "Split into parts",
              "ICA (MELODIC) separates the signal into components",
              { titleSize: 25, bodySize: 20 },
            ),
            band([1296, 64, 520, 250], undefined, "remove-the-noise"),
            card([1320, 89, 144, 90], "Signal", "keep", {
              fill: "sun",
              titleSize: 20,
              bodySize: 17,
              centered: true,
            }),
            card([1484, 89, 144, 90], "Motion", "remove", {
              titleSize: 20,
              bodySize: 17,
              dashed: true,
              centered: true,
            }),
            card([1648, 89, 144, 90], "Pulse", "remove", {
              titleSize: 20,
              bodySize: 17,
              dashed: true,
              centered: true,
            }),
            card([1320, 199, 144, 90], "Signal", "keep", {
              fill: "sun",
              titleSize: 20,
              bodySize: 17,
              centered: true,
            }),
            card([1484, 199, 144, 90], "Scanner", "remove", {
              titleSize: 20,
              bodySize: 17,
              dashed: true,
              centered: true,
            }),
            card([1648, 199, 144, 90], "Signal", "keep", {
              fill: "sun",
              titleSize: 20,
              bodySize: 17,
              centered: true,
            }),
            card(
              [1296, 338, 520, 128],
              "Remove the noise",
              "A classifier (FIX) sorts them, then people check. 2 of 3 have to agree.",
              { titleSize: 25, bodySize: 20 },
            ),
            plot([1296, 574, 520, 250], CLEAN, "The same signal, clean"),
            card([1296, 848, 520, 128], "Filter", "Keep 0.01 to 0.1 Hz", {
              titleSize: 25,
              bodySize: 20,
            }),
            band([680, 574, 520, 250], undefined, "measure"),
            bar([716, 728, 40, 60], "sky"),
            bar([767, 668, 40, 120], "lake"),
            bar([818, 700, 40, 88], "sky"),
            bar([869, 618, 40, 170], "lake"),
            bar([920, 684, 40, 104], "sky"),
            bar([971, 642, 40, 146], "lake"),
            bar([1022, 712, 40, 76], "sky"),
            bar([1073, 656, 40, 132], "lake"),
            bar([1124, 692, 40, 96], "sky"),
            card(
              [680, 848, 520, 128],
              "Measure",
              "How much each voxel varies over time (SD of BOLD)",
              { titleSize: 25, bodySize: 20 },
            ),
            image(
              [64, 574, 520, 250],
              "/projects/neural-variability/p_pls.webp",
              "Brain maps of where the signal changed",
              { id: "brain-maps-of", contain: true, padding: 16 },
            ),
            card(
              [64, 848, 520, 128],
              "Compare the two scans",
              "Partial least squares, with 500 permutations",
              { titleSize: 25, bodySize: 20 },
            ),
          ],
          arrows: [
            arrowAlong(
              [
                [584, 189],
                [680, 189],
              ],
              "From Scan to Split into parts",
            ),
            arrow(
              "brain-slices-of",
              "remove-the-noise",
              "From Split into parts to Remove the noise",
            ),
            arrowAlong(
              [
                [1556, 466],
                [1556, 574],
              ],
              "From Remove the noise to Filter",
            ),
            arrowAlong(
              [
                [1296, 699],
                [1200, 699],
              ],
              "From Filter to Measure",
            ),
            arrow(
              "measure",
              "brain-maps-of",
              "From Measure to Compare the two scans",
            ),
          ],
        },
      ],
    },
    {
      height: 1000,
      frames: [
        {
          title: "Noise or signal?",
          width: 1000,
          items: [
            image(
              [64, 64, 872, 380],
              "/projects/neural-variability/p_ica.webp",
              "Slices of a component that is head motion",
              { contain: true, black: true },
            ),
            text(
              [64, 468, 872],
              25,
              "This component is head motion. You can tell from the ring around the edge of the brain.",
              { style: "medium" },
            ),
            card(
              [64, 582, 872, 158],
              "Train on wave 1, run on wave 2",
              "I trained the classifier on hand labels from the first scans, then ran it on the second at thresholds of 5, 10, 15 and 20.",
              { fill: "sun", titleSize: 25, bodySize: 21 },
            ),
            card(
              [64, 778, 872, 158],
              "Fix the batch scripts",
              "They skipped people whose output files already existed, so I fixed that.",
              { titleSize: 25, bodySize: 21 },
            ),
          ],
        },
        {
          title: "What the maps show",
          width: 1760,
          items: [
            title(
              [64, 60, 752],
              33,
              "Variability went down between the two scans.",
            ),
            image(
              [64, 134, 752, 250],
              "/projects/neural-variability/p_pls.webp",
              "Slices showing where variability changed between waves",
              {
                caption:
                  "Same people, two scans. Red and yellow: variability fell. Blue: it rose.",
              },
            ),
            image(
              [64, 470, 752, 306],
              "/projects/neural-variability/p_cross.webp",
              "Slices showing where variability differs between young and older adults",
              {
                caption:
                  "Young and older adults compared. Yellow and red: lower with age.",
                black: true,
              },
            ),
            text(
              [64, 880, 752],
              23,
              "Both show it mostly in frontal and parietal areas.",
              { style: "strong" },
            ),
            image(
              [904, 64, 792, 495],
              "/projects/neural-variability/hp_poster.webp",
              "Research poster: Longitudinal Changes in Neural Variability",
            ),
            title(
              [904, 600, 792],
              31,
              "Longitudinal Changes in Neural Variability",
            ),
            text(
              [904, 654, 792],
              22,
              "With the Polk Lab at the University of Michigan.",
            ),
            note(
              [904, 756, 792, 180],
              "sky",
              "I wrote up the pipeline and handed it to the lab in July 2025.",
              { size: 25, tilt: -0.6 },
            ),
          ],
        },
      ],
    },
  ],
};

/** What is in the Trash. All of it is made up for fun, except the comics. */
interface TrashBase {
  name: string;
  size: string;
  date: string;
}

export interface TrashPicture extends TrashBase {
  type: "image";
  src: string;
  alt: string;
  /** Where a picture that isn't Brian's comes from. */
  credit?: { label: string; href: string };
}

export interface TrashText extends TrashBase {
  type: "text" | "code";
  text: string;
}

export interface TrashFolder extends TrashBase {
  type: "folder" | "archive";
  children: readonly TrashFile[];
}

export type TrashFile = TrashPicture | TrashText;
export type TrashItem = TrashFile | TrashFolder;

/** xkcd may be reused with a link back: https://xkcd.com/license.html */
const xkcd = (
  file: string,
  number: number,
  title: string,
  name: string,
  size: string,
  date: string,
  alt: string,
): TrashPicture => ({
  type: "image",
  name,
  size,
  date,
  src: `/trash/memes/${file}.webp`,
  alt,
  credit: {
    label: `"${title}" by Randall Munroe, xkcd.com, CC BY-NC 2.5`,
    href: `https://xkcd.com/${number}/`,
  },
});

const MEMES: readonly TrashPicture[] = [
  xkcd(
    "compiling",
    303,
    "Compiling",
    "my_code_is_compiling.png",
    "11 KB",
    "June 29, 2024",
    "Two programmers sword fight on office chairs. Their excuse to the boss: the code is compiling.",
  ),
  xkcd(
    "git_commit",
    1296,
    "Git Commit",
    "commit_messages_at_2am.png",
    "14 KB",
    "June 29, 2024",
    "A list of git commit messages that start out useful and end up as keyboard mashing.",
  ),
  xkcd(
    "git",
    1597,
    "Git",
    "how_i_use_git.png",
    "13 KB",
    "June 30, 2024",
    "Someone explains git: memorize these commands, and if you get errors, delete the project and download a fresh copy.",
  ),
  xkcd(
    "fixing_problems",
    1739,
    "Fixing Problems",
    "current_status.png",
    "7 KB",
    "June 30, 2024",
    "Someone at a desk is fixing the problems they made while fixing the problems they made.",
  ),
  xkcd(
    "dependency",
    2347,
    "Dependency",
    "all_of_infrastructure.png",
    "10 KB",
    "July 2, 2024",
    "A tower of blocks labeled all modern digital infrastructure, resting on one thin block kept up by a random person in Nebraska.",
  ),
  xkcd(
    "automation",
    1319,
    "Automation",
    "i_will_automate_it.png",
    "9 KB",
    "July 2, 2024",
    "Two graphs. In theory, automating a task saves time. In reality, there is no time left for the task.",
  ),
];

const EMBARRASSING_CODE = `// TODO: ask someone if there is a better way
function isEven(n) {
  if (n === 0) return true;
  if (n === 1) return false;
  if (n === 2) return true;
  if (n === 3) return false;
  if (n === 4) return true;
  // that should cover most numbers
  return Math.random() > 0.5;
}

let x = true;
if (x == true) {
  x = true;
} else if (x == false) {
  x = false;
} else {
  console.log("how did you get here");
}
`;

export const TRASH: readonly TrashItem[] = [
  {
    type: "image",
    name: "screenshot_do_not_open.png",
    size: "2.4 MB",
    date: "March 15, 2024",
    src: "/trash/screenshot_do_not_open.webp",
    alt: 'A dialog that says "You opened it. The file name had one request." The buttons are Sorry and Not sorry.',
  },
  {
    type: "image",
    name: "bug_that_haunts_me.png",
    size: "892 KB",
    date: "October 13, 2023",
    src: "/trash/bug_that_haunts_me.webp",
    alt: "A terminal where the same command fails once and then works, with nothing changed.",
  },
  {
    type: "image",
    name: "cursed_selfie_2024.png",
    size: "3.1 MB",
    date: "April 1, 2024",
    src: "/trash/cursed_selfie_2024.webp",
    alt: "A mirror selfie of someone in a black hoodie and a lobster mask that covers the whole head.",
  },
  {
    type: "image",
    name: "desk_garden.webp",
    size: "198 KB",
    date: "December 25, 2026",
    src: "/mac/desk-garden.webp",
    alt: "A drawing of a keyboard growing out of a garden, with plants, small animals and the hooded mascot on it.",
  },
  {
    type: "archive",
    name: "old_portfolio_v1.zip",
    size: "47.2 MB",
    date: "January 8, 2023",
    children: [
      {
        type: "code",
        name: "index.html",
        size: "2 KB",
        date: "January 2, 2023",
        text: `<marquee>welcome to my website</marquee>\n<center>\n  <h1>UNDER CONSTRUCTION</h1>\n  <!-- it was always under construction -->\n</center>\n`,
      },
      {
        type: "code",
        name: "index_final.html",
        size: "2 KB",
        date: "January 5, 2023",
        text: `<!-- same as index.html but the marquee is faster -->\n<marquee scrollamount="40">welcome to my website</marquee>\n`,
      },
      {
        type: "code",
        name: "index_final_REAL_v2.html",
        size: "3 KB",
        date: "January 8, 2023",
        text: `<!-- do not touch. it works and nobody knows why -->\n<div><div><div><div><div>\n  <p>hello</p>\n</div></div></div></div></div>\n`,
      },
    ],
  },
  {
    type: "code",
    name: "embarrassing_code.js",
    size: "12 KB",
    date: "May 22, 2024",
    text: EMBARRASSING_CODE,
  },
  {
    type: "folder",
    name: "secret_memes",
    size: `${MEMES.length} items`,
    date: "July 2, 2024",
    children: MEMES,
  },
  {
    type: "folder",
    name: "old_code",
    size: "3 items",
    date: "February 14, 2023",
    children: [
      {
        type: "code",
        name: "hello_world_v7.py",
        size: "1 KB",
        date: "February 1, 2023",
        text: `# v1 to v6 did not work\nprint("hello wrold")\n`,
      },
      {
        type: "code",
        name: "do_not_run.sh",
        size: "1 KB",
        date: "February 9, 2023",
        text: `#!/bin/bash\n# i ran it\necho "why"\nsleep 999999\n`,
      },
      {
        type: "text",
        name: "notes_to_self.txt",
        size: "1 KB",
        date: "February 14, 2023",
        text: "1. name files better\n2. see file name\n",
      },
    ],
  },
  {
    type: "text",
    name: "TODO_from_3_years_ago.txt",
    size: "4 KB",
    date: "March 3, 2022",
    text: `[x] make a todo list\n[ ] do the todo list\n[ ] learn vim\n[ ] exit vim\n[ ] clean up the desktop\n[ ] move this file somewhere I will see it\n`,
  },
  {
    type: "text",
    name: "definitely_not_my_passwords.txt",
    size: "128 bytes",
    date: "April 1, 2024",
    text: `email:   nice try\nbank:    also nice try\nwifi:    it is on the fridge\n\nThe file name was very clear.\n`,
  },
];

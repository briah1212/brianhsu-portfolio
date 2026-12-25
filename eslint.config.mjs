import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Photos and covers use next/image. Icons, SVGs and the pre-rendered laptop
      // frames are already the size they show at, so they stay plain <img>.
      "@next/next/no-img-element": "off",
    },
  },
  // The website and the Mac are two separate worlds: they share content and
  // lib code, never components.
  {
    files: ["src/components/site/**", "src/components/board/**", "src/app/(site)/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "components/mac|store/|/mac/",
              message: "Website code may not import Mac code.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/components/mac/**", "src/app/mac/**", "src/store/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "components/(site|board)|\\./(site|board)/|\\(site\\)",
              message: "Mac code may not import website code.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/content/**", "src/lib/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "components/|store/",
              message: "Shared code may not import from either world.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Claude Code session data (background-task worktrees live here)
    ".claude/**",
    // Built elsewhere: Docket's demo.
    "public/mac/docket/docket.js",
  ]),
]);

export default eslintConfig;

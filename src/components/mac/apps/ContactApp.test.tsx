import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ContactApp } from "./ContactApp";

it("links to Brian's mail, profiles and resume", () => {
  render(<ContactApp />);
  const hrefs = screen
    .getAllByRole("link")
    .map((link) => link.getAttribute("href"));
  expect(hrefs).toEqual([
    expect.stringMatching(/^mailto:.+@/),
    expect.stringMatching(/^https:\/\/www\.linkedin\.com\/in\/\w+$/),
    expect.stringMatching(/^https:\/\/github\.com\/\w+$/),
    "/Resume.pdf",
  ]);
});

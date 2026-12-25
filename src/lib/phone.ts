/**
 * Too small for the Mac: narrow, or a phone on its side. The `phone` variant
 * in mac.css says the same.
 */
export const PHONE_QUERY =
  "(width < 48rem) or ((pointer: coarse) and (height < 31rem))";

/** What a phone gets instead of the Mac, on Home and at /mac. */
export const PHONE_MESSAGE = {
  title: "Open this on a computer",
  body: "My Mac needs a wider screen than this one.",
};

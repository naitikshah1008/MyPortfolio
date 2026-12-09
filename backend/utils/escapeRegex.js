// Treat user search text literally so characters like "(" or "*" can't break
// (or slow down) the regular expressions used for searching.
export const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

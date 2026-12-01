// Tests for the lone `!` bang ("I'm Feeling Lucky"). A separate file from resolve.test.ts,
// so syncing with upstream does not conflict.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { resolveRedirect } from "./resolve.ts";

const table = [
  "",
  "!\twww.google.com\thttps://www.google.com/search?btnI=1&q={{{s}}}",
  "g\twww.google.com\thttps://www.google.com/search?q={{{s}}}",
  "gh\tgithub.com\thttps://github.com/search?q={{{s}}}",
  "",
].join("\n");
const resolve = (query: string) => resolveRedirect(query, "g", table, true);

test("a lone ! opens the first result", () => {
  assert.equal(resolve("! youtube"), "https://www.google.com/search?btnI=1&q=youtube");
  assert.equal(resolve("tailwind flex wrap !"), "https://www.google.com/search?btnI=1&q=tailwind%20flex%20wrap");
  assert.equal(resolve("t3 ! chat"), "https://www.google.com/search?btnI=1&q=t3%20chat");
});

test("a lone ! without a search opens the site", () => {
  assert.equal(resolve("!"), "https://www.google.com");
});

test("other bangs and ! inside words are unchanged", () => {
  assert.equal(resolve("!gh unduck"), "https://github.com/search?q=unduck");
  assert.equal(resolve("hello!"), "https://www.google.com/search?q=hello!");
  assert.equal(resolve("css !important"), "https://www.google.com/search?q=css%20!important");
});

test("without a ! bang in the table, a lone ! stays in the search", () => {
  const noLucky = table.replace(/\n!\t[^\n]*/, "");
  assert.equal(resolveRedirect("! youtube", "g", noLucky, true), "https://www.google.com/search?q=!%20youtube");
  assert.equal(resolveRedirect("! youtube", "g", noLucky, false), undefined);
});

test("the ! bang is in the inlined popular bangs", () => {
  const bangs = readFileSync(new URL("../public/bangs.txt", import.meta.url), "utf8");
  assert.ok(bangs.startsWith("\n!\t"), "run pnpm sync-bangs after editing scripts/custom-bangs.json");
});

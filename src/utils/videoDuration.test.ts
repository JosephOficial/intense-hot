import { describe, expect, test } from "bun:test";
import { normalizeVideoDuration } from "./videoDuration";

describe("Streamer video duration serialization", () => {
  test("recorded WebM Infinity is saved as zero instead of null", () => {
    expect(JSON.stringify({ duration_seconds: normalizeVideoDuration(Infinity) }))
      .toBe('{"duration_seconds":0}');
  });
  test("unreadable metadata never sends null", () => {
    expect(normalizeVideoDuration(NaN)).toBe(0);
    expect(normalizeVideoDuration(-Infinity)).toBe(0);
    expect(normalizeVideoDuration(-1)).toBe(0);
  });
  test("finite video duration is rounded to whole seconds", () => {
    expect(normalizeVideoDuration(45.6)).toBe(46);
  });
});
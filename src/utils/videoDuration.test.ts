/// <reference types="node" />
import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { normalizeVideoDuration } from "./videoDuration";

describe("Streamer video duration serialization", () => {
  test("recorded WebM Infinity is saved as zero instead of null", () => {
    assert.equal(JSON.stringify({ duration_seconds: normalizeVideoDuration(Infinity) }), '{"duration_seconds":0}');
  });
  test("unreadable metadata never sends null", () => {
    assert.equal(normalizeVideoDuration(NaN), 0);
    assert.equal(normalizeVideoDuration(-Infinity), 0);
    assert.equal(normalizeVideoDuration(-1), 0);
  });
  test("finite video duration is rounded to whole seconds", () => {
    assert.equal(normalizeVideoDuration(45.6), 46);
  });
});
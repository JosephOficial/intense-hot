/// <reference types="node" />
import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { buildTopTen, pickContinueWatching } from "./streamerCatalog";

const demos = ["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8"];

describe("Streamer Netflix rows", () => {
  test("Top 10 ranks approved videos by views and fills with demo covers", () => {
    const top = buildTopTen([{ id: "a", views_count: 2 }, { id: "b", views_count: 9 }], demos);
    assert.equal(top.length, 10);
    assert.deepEqual(top.slice(0, 2).map((i) => i.kind === "video" && i.video.id), ["b", "a"]);
    assert.deepEqual(top.slice(2).map((i) => i.kind === "demo" && i.demo), demos);
  });
  test("Top 10 never shows more than 10 items", () => {
    const many = Array.from({ length: 14 }, (_, i) => ({ id: String(i), views_count: i }));
    assert.equal(buildTopTen(many, demos).length, 10);
  });
  test("Continue watching keeps started, unfinished videos only", () => {
    const videos = [{ id: "a" }, { id: "b" }, { id: "c" }];
    const result = pickContinueWatching([
      { video_id: "a", progress_seconds: 40, completed: false },
      { video_id: "b", progress_seconds: 90, completed: true },
      { video_id: "c", progress_seconds: 2, completed: false },
    ], videos);
    assert.deepEqual(result.map((v) => v.id), ["a"]);
  });
});
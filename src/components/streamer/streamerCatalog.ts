export interface HistoryEntry { video_id: string; progress_seconds: number; completed: boolean }
export interface RankableVideo { id: string; views_count: number }
export type TopTenItem<V, D> = { kind: "video"; video: V } | { kind: "demo"; demo: D };

/** Netflix-style Top 10: approved videos by views first, demonstration covers fill remaining places. */
export function buildTopTen<V extends RankableVideo, D>(videos: V[], demos: D[]): TopTenItem<V, D>[] {
  const real = [...videos].sort((a, b) => b.views_count - a.views_count).slice(0, 10).map((video) => ({ kind: "video" as const, video }));
  return [...real, ...demos.slice(0, 10 - real.length).map((demo) => ({ kind: "demo" as const, demo }))];
}

/** Started but unfinished videos, most recent first. */
export function pickContinueWatching<V extends { id: string }>(history: HistoryEntry[], videos: V[]): V[] {
  const byId = new Map(videos.map((v) => [v.id, v]));
  return history.filter((h) => !h.completed && h.progress_seconds > 5).map((h) => byId.get(h.video_id)).filter(Boolean) as V[];
}
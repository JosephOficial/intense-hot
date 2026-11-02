/** Unknown/live metadata must never serialize as null in a video save. */
export function normalizeVideoDuration(duration: number): number {
  return Number.isFinite(duration) && duration > 0 ? Math.round(duration) : 0;
}

export function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const finish = (duration: number) => {
      clearTimeout(timeout);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      resolve(normalizeVideoDuration(duration));
    };
    const timeout = setTimeout(() => finish(0), 10_000);
    video.preload = "metadata";
    video.onloadedmetadata = () => finish(video.duration);
    video.onerror = () => finish(0);
    video.src = url;
  });
}
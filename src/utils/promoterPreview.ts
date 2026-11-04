export const PREVIEW_SECONDS = 7;

function loadVideo(file: File) {
  return new Promise<{ video: HTMLVideoElement; url: string }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onloadeddata = () => resolve({ video, url });
    video.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Não foi possível ler este vídeo.")); };
  });
}

/** Records the first 7 seconds of a video (no audio, max 720p) as the public preview. */
export async function makeVideoPreview(file: File): Promise<Blob> {
  const { video, url } = await loadVideo(file);
  try {
    const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((video.videoWidth * scale) / 2) * 2 || 360;
    canvas.height = Math.round((video.videoHeight * scale) / 2) * 2 || 640;
    const ctx = canvas.getContext("2d")!;
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
    if (!mime || typeof canvas.captureStream !== "function") throw new Error("Seu navegador não consegue gerar a prévia.");
    const recorder = new MediaRecorder(canvas.captureStream(24), { mimeType: mime, videoBitsPerSecond: 1_200_000 });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<Blob>((r) => (recorder.onstop = () => r(new Blob(chunks, { type: "video/webm" }))));
    const limit = Math.min(PREVIEW_SECONDS, Number.isFinite(video.duration) ? video.duration : PREVIEW_SECONDS);
    recorder.start(500);
    await video.play();
    await new Promise<void>((resolve) => {
      const draw = () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        if (video.currentTime >= limit || video.ended) return resolve();
        requestAnimationFrame(draw);
      };
      draw();
    });
    video.pause();
    recorder.stop();
    return await done;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Blurred, small JPEG used as the public preview of a paid photo. */
export async function makePhotoPreview(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 480 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.filter = "blur(18px)";
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return await new Promise<Blob>((r, j) => canvas.toBlob((b) => (b ? r(b) : j(new Error("Falha na prévia"))), "image/jpeg", 0.7));
}

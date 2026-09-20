const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1080;
const SKIP_SIZE = 12 * 1024 * 1024; // vídeos pequenos já sobem direto

function canRecord() {
  return typeof MediaRecorder !== "undefined" && typeof HTMLCanvasElement.prototype.captureStream === "function";
}

function pickMimeType() {
  const candidates = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

function loadVideo(file: File) {
  return new Promise<{ video: HTMLVideoElement; url: string }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.muted = false;
    video.volume = 0;
    video.playsInline = true;
    video.preload = "auto";
    video.onloadedmetadata = () => resolve({ video, url });
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível ler este vídeo."));
    };
  });
}

/**
 * Reduz vídeos grandes para no máximo Full HD (1920x1080) no próprio navegador.
 * Se não for possível processar, devolve o arquivo original.
 */
export async function compressVideoToFullHD(
  file: File,
  onProgress?: (percent: number) => void
): Promise<File> {
  if (!file.type.startsWith("video/")) return file;
  if (!canRecord()) return file;

  let loaded: { video: HTMLVideoElement; url: string } | null = null;
  try {
    loaded = await loadVideo(file);
    const { video, url } = loaded;
    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!width || !height) return file;

    const scale = Math.min(1, MAX_WIDTH / width, MAX_HEIGHT / height);
    if (scale === 1 && file.size <= SKIP_SIZE) return file;

    const mimeType = pickMimeType();
    if (!mimeType) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round((width * scale) / 2) * 2;
    canvas.height = Math.round((height * scale) / 2) * 2;
    const context = canvas.getContext("2d");
    if (!context) return file;

    const stream = canvas.captureStream(30);
    const source = (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
    source?.getAudioTracks().forEach((track) => stream.addTrack(track));

    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };

    const finished = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    });

    recorder.start(1000);
    await video.play();

    let frame = 0;
    const draw = () => {
      if (video.ended || video.paused) return;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      if (++frame % 10 === 0 && video.duration) {
        onProgress?.(Math.min(99, Math.round((video.currentTime / video.duration) * 100)));
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);

    await new Promise<void>((resolve) => { video.onended = () => resolve(); });
    recorder.stop();
    stream.getTracks().forEach((track) => track.stop());
    const blob = await finished;
    onProgress?.(100);
    URL.revokeObjectURL(url);
    loaded = null;

    if (!blob.size || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, "") + "-fullhd.webm";
    return new File([blob], name, { type: "video/webm" });
  } catch {
    return file;
  } finally {
    if (loaded) URL.revokeObjectURL(loaded.url);
  }
}

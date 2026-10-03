import { useState, useCallback, useEffect, useRef } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Loader2, Send, X, Volume2, VolumeX, RotateCw } from "lucide-react";
import { toast } from "sonner";

interface MediaEditorDialogProps {
  file: File | null;
  type: "image" | "video";
  onCancel: () => void;
  onConfirm: (editedFile: File, caption: string) => Promise<void> | void;
  showCaption?: boolean;
  title?: string;
}

/**
 * Edita mídia antes de enviar (estilo WhatsApp):
 * - Foto: cortar + girar + legenda
 * - Vídeo: cortar (início/fim) + mutar áudio + legenda
 */
export function MediaEditorDialog({ file, type, onCancel, onConfirm, showCaption = true, title }: MediaEditorDialogProps) {
  const [caption, setCaption] = useState("");
  const [processing, setProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Imagem
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState<number | undefined>(undefined); // undefined = livre
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  // Borrar rosto
  const [blurMode, setBlurMode] = useState(false);
  const [blurSpots, setBlurSpots] = useState<{ x: number; y: number; r: number }[]>([]);
  const [blurIntensity, setBlurIntensity] = useState(40); // 1-100
  const [blurSize, setBlurSize] = useState(12); // raio em % da largura
  const [blurredUrl, setBlurredUrl] = useState<string | null>(null);

  useEffect(() => {
    if (blurMode || !previewUrl || !blurSpots.length) { if (!blurSpots.length) setBlurredUrl(null); return; }
    let url: string | null = null;
    let cancelled = false;
    applyBlur(previewUrl, blurSpots, blurIntensity).then((u) => {
      if (cancelled) { URL.revokeObjectURL(u); return; }
      url = u;
      setBlurredUrl(u);
    }).catch(() => toast.error("Falha ao borrar a foto"));
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [blurMode, previewUrl, blurSpots, blurIntensity]);

  // Vídeo
  const videoRef = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [muted, setMuted] = useState(false);
  const [thumbs, setThumbs] = useState<string[]>([]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setCaption("");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setAspect(undefined);
    setCroppedAreaPixels(null);
    setBlurMode(false);
    setBlurSpots([]);
    setBlurredUrl(null);
    setTrimStart(0);
    setTrimEnd(0);
    setMuted(false);
    setThumbs([]);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleVideoLoaded = async () => {
    if (!videoRef.current) return;
    const d = videoRef.current.duration;
    if (isFinite(d) && d > 0) {
      setDuration(d);
      setTrimEnd(d);
      // Gerar 8 thumbnails para o filmstrip
      try {
        const t = await generateVideoThumbnails(videoRef.current, 8);
        setThumbs(t);
      } catch (err) {
        console.warn("Falha ao gerar thumbnails", err);
      }
    }
  };

  const handleConfirm = async () => {
    if (!file || !previewUrl) return;
    setProcessing(true);
    try {
      let edited: File = file;
      if (type === "image" && blurMode) {
        toast.info("Toque em Pronto para aplicar o borrão antes de enviar");
        return;
      }
      if (type === "image" && croppedAreaPixels) {
        edited = await cropImage(blurredUrl || previewUrl, croppedAreaPixels, rotation, file.name);
      } else if (type === "video") {
        const needsEdit = muted || trimStart > 0.1 || trimEnd < duration - 0.1;
        if (needsEdit && videoRef.current) {
          edited = await processVideo(videoRef.current, trimStart, trimEnd, muted, file.name);
        }
      }
      await onConfirm(edited, caption.trim());
    } catch (err: any) {
      console.error("[MediaEditor] erro:", err);
      toast.error(err?.message || "Falha ao processar mídia");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={!!file} onOpenChange={(o) => { if (!o && !processing) onCancel(); }}>
      <DialogContent className="max-w-lg p-0 bg-dark border-gray-800 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-gray-800">
          <button onClick={onCancel} disabled={processing} className="text-gray-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
          <span className="text-white text-sm font-medium">
            {title || (type === "image" ? "Editar foto" : "Editar vídeo")}
          </span>
          <div className="w-5" />
        </div>

        {/* Área de preview */}
        <div className="relative bg-black w-full" style={{ height: "55vh" }}>
          {type === "image" && previewUrl && blurMode && (
            <div className="flex h-full w-full items-center justify-center">
              <div className="relative inline-block max-h-full max-w-full">
                <img
                  src={previewUrl}
                  alt=""
                  className="block max-h-[55vh] max-w-full select-none"
                  draggable={false}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    setBlurSpots((s) => [...s, { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r: blurSize / 100 }]);
                  }}
                />
                {blurSpots.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setBlurSpots((all) => all.filter((_, j) => j !== i))}
                    className="absolute rounded-full border-2 border-primary"
                    style={{
                      left: `${s.x * 100}%`,
                      top: `${s.y * 100}%`,
                      width: `${s.r * 200}%`,
                      aspectRatio: "1",
                      transform: "translate(-50%, -50%)",
                      backdropFilter: `blur(${blurIntensity / 3}px)`,
                    }}
                    aria-label="Remover borrão"
                  />
                ))}
              </div>
            </div>
          )}
          {type === "image" && previewUrl && !blurMode && (
            <Cropper
              image={blurredUrl || previewUrl}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect}
              showGrid={true}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              onCropComplete={onCropComplete}
              objectFit="contain"
            />
          )}
          {type === "video" && previewUrl && (
            <video
              ref={videoRef}
              src={previewUrl}
              className="w-full h-full object-contain"
              controls
              muted={muted}
              onLoadedMetadata={handleVideoLoaded}
            />
          )}
        </div>

        {/* Controles */}
        <div className="p-3 space-y-3 bg-dark">
          {type === "image" && (
            <div className="space-y-2 rounded-xl bg-white/5 p-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setBlurMode((m) => !m)}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${blurMode ? "bg-primary text-white" : "bg-white/10 text-gray-200"}`}
                >
                  {blurMode ? "Pronto" : "Borrar rosto"}
                </button>
                {[{ label: "Leve", v: 25 }, { label: "Forte", v: 80 }].map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setBlurIntensity(p.v)}
                    className={`px-3 py-1 rounded-full text-xs ${blurIntensity === p.v ? "bg-primary text-white" : "bg-white/5 text-gray-300"}`}
                  >
                    {p.label}
                  </button>
                ))}
                {blurSpots.length > 0 && (
                  <button onClick={() => setBlurSpots([])} className="ml-auto text-xs text-gray-400 hover:text-white">Limpar</button>
                )}
              </div>
              {(blurMode || blurSpots.length > 0) && (
                <>
                  {blurMode && <p className="text-[11px] text-gray-400">Toque no rosto para borrar. Toque no círculo para remover.</p>}
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 w-16">Intensidade</span>
                    <Slider value={[blurIntensity]} min={5} max={100} step={1} onValueChange={(v) => setBlurIntensity(v[0])} className="flex-1" />
                  </div>
                  {blurMode && (
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-16">Tamanho</span>
                      <Slider value={[blurSize]} min={4} max={30} step={1} onValueChange={(v) => setBlurSize(v[0])} className="flex-1" />
                    </div>
                  )}
                </>
              )}
            </div>
          )}
          {type === "image" && !blurMode && (
            <>
              <div className="flex items-center gap-2 overflow-x-auto">
                {[
                  { label: "Livre", val: undefined },
                  { label: "1:1", val: 1 },
                  { label: "4:5", val: 4 / 5 },
                  { label: "16:9", val: 16 / 9 },
                  { label: "9:16", val: 9 / 16 },
                ].map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setAspect(p.val)}
                    className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${
                      aspect === p.val ? "bg-primary text-white" : "bg-white/5 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-12">Zoom</span>
                <Slider
                  value={[zoom]}
                  min={1}
                  max={3}
                  step={0.05}
                  onValueChange={(v) => setZoom(v[0])}
                  className="flex-1"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="text-white"
                >
                  <RotateCw className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}

          {type === "video" && duration > 0 && (
            <>
              {/* Filmstrip de miniaturas com região de recorte */}
              {thumbs.length > 0 && (
                <div className="relative h-14 rounded-md overflow-hidden bg-black/40">
                  <div className="absolute inset-0 flex">
                    {thumbs.map((t, i) => (
                      <img
                        key={i}
                        src={t}
                        alt=""
                        className="h-full flex-1 object-cover opacity-70"
                      />
                    ))}
                  </div>
                  {/* Sombras das partes cortadas */}
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-black/70 pointer-events-none"
                    style={{ width: `${(trimStart / duration) * 100}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 right-0 bg-black/70 pointer-events-none"
                    style={{ width: `${((duration - trimEnd) / duration) * 100}%` }}
                  />
                  {/* Borda da seleção */}
                  <div
                    className="absolute top-0 bottom-0 border-2 border-primary pointer-events-none"
                    style={{
                      left: `${(trimStart / duration) * 100}%`,
                      width: `${((trimEnd - trimStart) / duration) * 100}%`,
                    }}
                  />
                </div>
              )}
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-12">Início</span>
                <Slider
                  value={[trimStart]}
                  min={0}
                  max={duration}
                  step={0.1}
                  onValueChange={(v) => {
                    const nv = Math.min(v[0], trimEnd - 0.5);
                    setTrimStart(nv);
                    if (videoRef.current) videoRef.current.currentTime = nv;
                  }}
                  className="flex-1"
                />
                <span className="text-xs text-gray-400 w-10">{trimStart.toFixed(1)}s</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-12">Fim</span>
                <Slider
                  value={[trimEnd]}
                  min={0}
                  max={duration}
                  step={0.1}
                  onValueChange={(v) => {
                    const nv = Math.max(v[0], trimStart + 0.5);
                    setTrimEnd(nv);
                    if (videoRef.current) videoRef.current.currentTime = nv;
                  }}
                  className="flex-1"
                />
                <span className="text-xs text-gray-400 w-10">{trimEnd.toFixed(1)}s</span>
              </div>
              <button
                onClick={() => setMuted((m) => !m)}
                className="flex items-center gap-2 text-sm text-white px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {muted ? "Áudio removido" : "Remover áudio"}
              </button>
            </>
          )}

          <div className="flex items-center gap-2 pt-2 border-t border-gray-800">
            {showCaption && (
              <Input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Adicionar legenda..."
                maxLength={1000}
                className="flex-1 bg-white/5 border-0 text-white placeholder-gray-400 rounded-full"
                disabled={processing}
              />
            )}
            {!showCaption && <div className="flex-1" />}
            <Button
              onClick={async () => {
                if (!file) return;
                setProcessing(true);
                try {
                  await onConfirm(file, caption.trim());
                } finally {
                  setProcessing(false);
                }
              }}
              disabled={processing}
              variant="ghost"
              className="text-xs text-gray-300 hover:text-white rounded-full px-3 h-10 shrink-0"
              title="Enviar sem editar (preserva GIF animado)"
            >
              Original
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={processing}
              size="icon"
              className="bg-primary hover:bg-primary/90 rounded-full h-10 w-10 shrink-0"
            >
              {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ===== Helpers =====

async function cropImage(src: string, area: Area, rotation: number, originalName: string): Promise<File> {
  const img = await loadImage(src);
  const rad = (rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const bBoxW = img.width * cos + img.height * sin;
  const bBoxH = img.width * sin + img.height * cos;

  // Canvas rotacionado com a imagem inteira
  const rotCanvas = document.createElement("canvas");
  rotCanvas.width = bBoxW;
  rotCanvas.height = bBoxH;
  const rctx = rotCanvas.getContext("2d")!;
  rctx.translate(bBoxW / 2, bBoxH / 2);
  rctx.rotate(rad);
  rctx.drawImage(img, -img.width / 2, -img.height / 2);

  // Canvas final com o recorte
  const canvas = document.createElement("canvas");
  canvas.width = area.width;
  canvas.height = area.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(rotCanvas, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);

  const blob: Blob = await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao gerar imagem"))), "image/jpeg", 0.92)
  );
  const ext = "jpg";
  const baseName = originalName.replace(/\.[^/.]+$/, "");
  return new File([blob], `${baseName}-edit.${ext}`, { type: "image/jpeg" });
}

async function applyBlur(src: string, spots: { x: number; y: number; r: number }[], intensity: number): Promise<string> {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  const px = Math.max(2, (intensity / 100) * img.width * 0.04);
  for (const s of spots) {
    const cx = s.x * img.width, cy = s.y * img.height, rad = s.r * img.width;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = `blur(${px}px)`;
    // desenha várias vezes para borrar bem as bordas internas
    ctx.drawImage(img, 0, 0);
    ctx.drawImage(canvas, 0, 0);
    ctx.restore();
  }
  const blob: Blob = await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao borrar"))), "image/jpeg", 0.92)
  );
  return URL.createObjectURL(blob);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

async function processVideo(
  video: HTMLVideoElement,
  start: number,
  end: number,
  mute: boolean,
  originalName: string
): Promise<File> {
  // captureStream pode não existir em todos os browsers
  const anyVid = video as any;
  if (typeof anyVid.captureStream !== "function" && typeof anyVid.mozCaptureStream !== "function") {
    toast.error("Edição de vídeo não suportada neste navegador — enviando original");
    const buf = await fetch(video.src).then((r) => r.blob());
    return new File([buf], originalName, { type: buf.type || "video/mp4" });
  }

  const stream: MediaStream =
    typeof anyVid.captureStream === "function" ? anyVid.captureStream() : anyVid.mozCaptureStream();

  // Remover trilhas de áudio se mute
  if (mute) {
    stream.getAudioTracks().forEach((t) => stream.removeTrack(t));
  }

  const mime = pickVideoMime();
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const done = new Promise<Blob>((res) => {
    recorder.onstop = () => res(new Blob(chunks, { type: mime || "video/webm" }));
  });

  // Posicionar e tocar
  video.muted = true; // sem áudio audível durante o re-encode
  video.currentTime = start;
  await new Promise((r) => setTimeout(r, 100));

  recorder.start(100);
  await video.play().catch(() => {});

  await new Promise<void>((res) => {
    const tick = () => {
      if (video.currentTime >= end || video.ended) {
        video.pause();
        res();
      } else {
        requestAnimationFrame(tick);
      }
    };
    tick();
  });

  recorder.stop();
  const blob = await done;
  const ext = (mime || "video/webm").includes("mp4") ? "mp4" : "webm";
  const baseName = originalName.replace(/\.[^/.]+$/, "");
  return new File([blob], `${baseName}-edit.${ext}`, { type: blob.type });
}

function pickVideoMime(): string | undefined {
  const cands = ["video/mp4;codecs=h264,aac", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  if (typeof MediaRecorder === "undefined") return undefined;
  return cands.find((c) => {
    try { return (MediaRecorder as any).isTypeSupported(c); } catch { return false; }
  });
}

async function generateVideoThumbnails(video: HTMLVideoElement, count: number): Promise<string[]> {
  const duration = video.duration;
  if (!isFinite(duration) || duration <= 0) return [];
  // Clonar o vídeo para não interferir no preview principal
  const v = document.createElement("video");
  v.src = video.src;
  v.crossOrigin = "anonymous";
  v.muted = true;
  v.playsInline = true;
  await new Promise<void>((res, rej) => {
    v.onloadedmetadata = () => res();
    v.onerror = () => rej(new Error("Falha ao carregar vídeo"));
  });
  const w = 80;
  const h = Math.round((v.videoHeight / v.videoWidth) * w) || 56;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = (duration / count) * i + duration / (count * 2);
    v.currentTime = Math.min(t, duration - 0.05);
    await new Promise<void>((res) => {
      const handler = () => {
        v.removeEventListener("seeked", handler);
        res();
      };
      v.addEventListener("seeked", handler);
    });
    try {
      ctx.drawImage(v, 0, 0, w, h);
      out.push(canvas.toDataURL("image/jpeg", 0.6));
    } catch {
      // ignora frames que falharem
    }
  }
  return out;
}

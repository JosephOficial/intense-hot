import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X } from "lucide-react";
import { Message } from "./types";

interface Props {
  message: Message;
}

export function CouplePresentationMessage({ message }: Props) {
  const [openFull, setOpenFull] = useState(false);
  const [openPhoto, setOpenPhoto] = useState(false);

  let data: any = null;
  try { data = JSON.parse(message.content); } catch { return null; }
  if (!data) return null;

  const isSingle = !!data.isSingle;
  const singleIsShe = data.singleGender === "she";

  const Card = ({ who, compact = false }: { who: "he" | "she"; compact?: boolean }) => {
    const isHe = who === "he";
    const color = isHe ? "#22d3ee" : "#f43f5e";
    const textCls = isHe ? "text-cyan-300" : "text-pink-300";
    const prefix = isHe ? "he" : "she";
    const sizeCls = compact ? "text-xs p-2 space-y-1" : "text-sm p-3 space-y-1.5";
    return (
      <div className={`rounded-lg border ${sizeCls}`}
        style={{ borderColor: color, boxShadow: `0 0 8px ${color}4d` }}>
        <div className={`text-center font-bold ${textCls}`}>{isHe ? "Ele (♂)" : "Ela (♀)"}</div>
        <div className="text-white">🤴 {data[`${prefix}Name`] || "—"}</div>
        <div className="text-white">🔞 {data[`${prefix}Age`] || "—"}</div>
        <div className="text-white">🌈 {data[`${prefix}Orientation`] || "—"}</div>
        <div className="text-white">📍 {data[`${prefix}City`] || "—"}</div>
      </div>
    );
  };

  const title = isSingle ? "APRESENTAÇÃO DO SOLTEIRO" : "APRESENTAÇÃO DO CASAL";

  return (
    <>
      <button
        onClick={() => setOpenFull(true)}
        className="rounded-2xl p-4 bg-dark-lighter/80 border border-white/10 max-w-[300px] space-y-3 text-left hover:border-white/30 transition"
      >
        <div className="text-center text-sm font-bold tracking-wider text-white">{title}</div>
        {data.photoUrl && (
          <div className="flex justify-center">
            <img src={data.photoUrl} alt="" className="w-32 h-32 rounded-xl object-cover" />
          </div>
        )}
        {isSingle ? (
          <div className="grid grid-cols-1 gap-2"><Card who={singleIsShe ? "she" : "he"} compact /></div>
        ) : (
          <div className="grid grid-cols-2 gap-2"><Card who="he" compact /><Card who="she" compact /></div>
        )}
        {data.interests && (
          <div className="text-xs text-white/80 italic line-clamp-2">"{data.interests}"</div>
        )}
      </button>

      {/* Fullscreen presentation */}
      <Dialog open={openFull} onOpenChange={setOpenFull}>
        <DialogContent className="max-w-md bg-dark-lighter border-white/10 p-5 max-h-[90vh] overflow-y-auto">
          <div className="text-center text-xl font-bold tracking-wider text-white">{title}</div>
          {data.photoUrl && (
            <div className="flex justify-center my-3">
              <img
                src={data.photoUrl}
                alt=""
                className="w-48 h-48 rounded-2xl object-cover cursor-zoom-in"
                onClick={(e) => { e.stopPropagation(); setOpenPhoto(true); }}
              />
            </div>
          )}
          {isSingle ? (
            <div className="grid grid-cols-1 gap-3"><Card who={singleIsShe ? "she" : "he"} /></div>
          ) : (
            <div className="grid grid-cols-2 gap-3"><Card who="he" /><Card who="she" /></div>
          )}
          {data.interests && (
            <div className="mt-3 p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] tracking-widest text-white/50 mb-1">SEUS INTERESSES</div>
              <p className="text-sm text-white whitespace-pre-wrap">{data.interests}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Fullscreen photo */}
      {data.photoUrl && (
        <Dialog open={openPhoto} onOpenChange={setOpenPhoto}>
          <DialogContent className="max-w-full w-screen h-screen p-0 bg-black/95 border-0 flex items-center justify-center">
            <button
              onClick={() => setOpenPhoto(false)}
              className="absolute top-4 right-4 z-10 bg-white/10 hover:bg-white/20 rounded-full p-2"
            >
              <X className="h-5 w-5 text-white" />
            </button>
            <img src={data.photoUrl} alt="" className="max-w-full max-h-full object-contain" />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

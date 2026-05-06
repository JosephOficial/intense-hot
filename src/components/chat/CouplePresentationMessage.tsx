import { Message } from "./types";

interface Props {
  message: Message;
}

export function CouplePresentationMessage({ message }: Props) {
  let data: any = null;
  try {
    data = JSON.parse(message.content);
  } catch {
    return null;
  }
  if (!data) return null;

  return (
    <div className="rounded-2xl p-4 bg-dark-lighter/80 border border-white/10 max-w-[300px] space-y-3">
      <div className="text-center text-sm font-bold tracking-wider text-white">
        APRESENTAÇÃO DO CASAL
      </div>
      {data.photoUrl && (
        <div className="flex justify-center">
          <img
            src={data.photoUrl}
            alt="Casal"
            className="w-32 h-32 rounded-xl object-cover"
          />
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <div
          className="rounded-lg p-2 border text-xs space-y-1"
          style={{
            borderColor: "#22d3ee",
            boxShadow: "0 0 8px rgba(34,211,238,0.3)",
          }}
        >
          <div className="text-center font-bold text-cyan-300">Ele (♂)</div>
          <div className="text-white">🤴 {data.heName || "—"}</div>
          <div className="text-white">🔞 {data.heAge || "—"}</div>
          <div className="text-white">🌈 {data.heOrientation || "—"}</div>
        </div>
        <div
          className="rounded-lg p-2 border text-xs space-y-1"
          style={{
            borderColor: "#f43f5e",
            boxShadow: "0 0 8px rgba(244,63,94,0.3)",
          }}
        >
          <div className="text-center font-bold text-pink-300">Ela (♀)</div>
          <div className="text-white">👑 {data.sheName || "—"}</div>
          <div className="text-white">🔞 {data.sheAge || "—"}</div>
          <div className="text-white">🌈 {data.sheOrientation || "—"}</div>
        </div>
      </div>
    </div>
  );
}

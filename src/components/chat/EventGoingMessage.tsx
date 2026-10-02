import { useNavigate } from "react-router-dom";
import { PartyPopper } from "lucide-react";

export const EVENT_GOING_MARKER = "##EVENTGO##";
const PHRASES = ["EU VOU", "CONFIRMEI PRESENÇA", "ESTAREI LÁ", "NÃO VEJO A HORA DE CHEGAR", "MARQUEI PRESENÇA", "BORA"];

export interface EventGoingData { phrase: string; eventId: string; title: string }

export function buildEventGoingContent(eventId: string, title: string) {
  const phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
  return `${EVENT_GOING_MARKER}${JSON.stringify({ phrase, eventId, title })}`;
}

export function parseEventGoing(content?: string | null): EventGoingData | null {
  if (!content || !content.startsWith(EVENT_GOING_MARKER)) return null;
  try {
    const d = JSON.parse(content.slice(EVENT_GOING_MARKER.length));
    return d?.eventId && d?.title ? d : null;
  } catch {
    return null;
  }
}

export function EventGoingMessage({ data }: { data: EventGoingData }) {
  const navigate = useNavigate();
  return (
    <p className="text-sm font-semibold">
      <PartyPopper className="mr-1 inline h-4 w-4 text-primary" />
      {data.phrase} -{" "}
      <button
        type="button"
        onClick={() => navigate(`/salas#evento-${data.eventId}`)}
        className="font-bold text-primary underline underline-offset-2"
      >
        {data.title}
      </button>
    </p>
  );
}

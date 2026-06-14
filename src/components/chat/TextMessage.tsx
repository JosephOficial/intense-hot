import { Message } from "./types";
import { LinkPreview } from "./LinkPreview";

const URL_RE = /(https?:\/\/[^\s]+)/gi;

function renderWithLinks(text: string) {
  const parts: Array<string | { url: string }> = [];
  let lastIndex = 0;
  text.replace(URL_RE, (match, _g, offset: number) => {
    if (offset > lastIndex) parts.push(text.slice(lastIndex, offset));
    parts.push({ url: match });
    lastIndex = offset + match.length;
    return match;
  });
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));

  return parts.map((p, i) =>
    typeof p === "string" ? (
      <span key={i}>{p}</span>
    ) : (
      <a
        key={i}
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline text-blue-300 hover:text-blue-200 break-all"
        onClick={(e) => e.stopPropagation()}
      >
        {p.url}
      </a>
    )
  );
}

export function TextMessage({ message }: { message: Message }) {
  const text = message.content || "";
  return (
    <div>
      <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
        {renderWithLinks(text)}
      </p>
      <LinkPreview text={text} />
    </div>
  );
}

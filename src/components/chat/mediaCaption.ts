export const CAPTION_SEPARATOR = "\n##CAPTION##\n";

export function encodeMediaContent(url: string, caption?: string): string {
  if (!caption) return url;
  return `${url}${CAPTION_SEPARATOR}${caption}`;
}

export function parseMediaContent(content: string): { url: string; caption: string } {
  if (!content) return { url: "", caption: "" };
  const idx = content.indexOf(CAPTION_SEPARATOR);
  if (idx === -1) return { url: content, caption: "" };
  return {
    url: content.slice(0, idx),
    caption: content.slice(idx + CAPTION_SEPARATOR.length),
  };
}

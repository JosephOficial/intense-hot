
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface GifPickerProps {
  onGifSelect: (url: string) => void;
  onClose: () => void;
}

const GIPHY_API_KEY = "dc6zaTOxFJmzC"; // Public demo key

export function GifPicker({ onGifSelect, onClose }: GifPickerProps) {
  const [search, setSearch] = useState("");
  const [gifs, setGifs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchGifs = async (q: string) => {
    setLoading(true);
    const url = `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(
      q
    )}&limit=10&rating=pg`;
    const res = await fetch(url);
    const data = await res.json();
    setGifs(data.data.map((gif: any) => gif.images.fixed_height.url));
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchGifs(search);
  };

  return (
    <div className="w-[320px] p-2">
      <form onSubmit={handleSearch} className="flex gap-2 mb-2">
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar GIF…"
          className="flex-1"
        />
        <button type="submit" className="px-2 py-1 text-sm bg-primary text-white rounded">
          Buscar
        </button>
      </form>
      {loading && <div className="flex justify-center items-center"><Loader2 className="animate-spin" /></div>}
      <div className="flex flex-wrap gap-2 max-h-[240px] overflow-y-auto">
        {gifs.map((gif, idx) => (
          <img
            key={idx}
            src={gif}
            alt="GIF"
            className="w-32 h-32 object-cover rounded cursor-pointer hover:ring-2 hover:ring-primary"
            onClick={() => { onGifSelect(gif); onClose(); }}
          />
        ))}
      </div>
    </div>
  );
}

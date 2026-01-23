import { useState } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Play, X, Radio, Tv2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Channel {
  id: number;
  name: string;
  logo: string;
  streamUrl: string;
  category: string;
  color: string;
}

const brazilianChannels: Channel[] = [
  { 
    id: 1, 
    name: "TV Cultura", 
    logo: "🎭", 
    streamUrl: "https://cdnlive.shooowit.net/shloloeng/tv_cultura.m3u8",
    category: "Educativo",
    color: "from-purple-500 to-indigo-600"
  },
  { 
    id: 2, 
    name: "TV Brasil", 
    logo: "🇧🇷", 
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10432/LVW10432_5VH9TqSQK9_live.m3u8",
    category: "Público",
    color: "from-green-500 to-emerald-600"
  },
  { 
    id: 3, 
    name: "Band", 
    logo: "📺", 
    streamUrl: "https://evpp.mm.uol.com.br/geob_band/bandtv/playlist.m3u8",
    category: "Variedades",
    color: "from-blue-500 to-cyan-600"
  },
  { 
    id: 4, 
    name: "Record News", 
    logo: "📰", 
    streamUrl: "https://record-live-hls.akamaized.net/recordnews/recordnews.m3u8",
    category: "Notícias",
    color: "from-red-500 to-rose-600"
  },
  { 
    id: 5, 
    name: "TV Aparecida", 
    logo: "⛪", 
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10190/ngrp:LVW10190_HBWuPBCqB7_live_all/playlist.m3u8",
    category: "Religioso",
    color: "from-amber-500 to-yellow-600"
  },
  { 
    id: 6, 
    name: "RedeTV!", 
    logo: "🌟", 
    streamUrl: "https://cdn-5.nowe.com/live/redetv/playlist.m3u8",
    category: "Entretenimento",
    color: "from-pink-500 to-fuchsia-600"
  },
  { 
    id: 7, 
    name: "TV Senado", 
    logo: "🏛️", 
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10620/ngrp:LVW10620_g5hYxPuPcw_live_all/playlist.m3u8",
    category: "Governo",
    color: "from-slate-500 to-gray-600"
  },
  { 
    id: 8, 
    name: "TV Câmara", 
    logo: "🏛️", 
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10619/ngrp:LVW10619_ByaSwTfGy7_live_all/playlist.m3u8",
    category: "Governo",
    color: "from-slate-600 to-zinc-700"
  },
  { 
    id: 9, 
    name: "Canal Rural", 
    logo: "🌾", 
    streamUrl: "https://cdn.jmvstream.com/w/LVW-8724/ngrp:LVW8724_SssKVGGQGW_live_all/playlist.m3u8",
    category: "Agro",
    color: "from-lime-500 to-green-600"
  },
  { 
    id: 10, 
    name: "CNN Brasil", 
    logo: "📡", 
    streamUrl: "https://cdn-3.nowe.com/live/cnn/playlist.m3u8",
    category: "Notícias",
    color: "from-red-600 to-red-800"
  },
  { 
    id: 11, 
    name: "Jovem Pan News", 
    logo: "🎙️", 
    streamUrl: "https://d2xfm497uv2pnp.cloudfront.net/out/v1/7c96a14d912345aba92f1abab1e10d56/index.m3u8",
    category: "Notícias",
    color: "from-orange-500 to-amber-600"
  },
  { 
    id: 12, 
    name: "TV Justiça", 
    logo: "⚖️", 
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10621/ngrp:LVW10621_wJVEYy3WRw_live_all/playlist.m3u8",
    category: "Governo",
    color: "from-violet-500 to-purple-600"
  },
];

const categories = ["Todos", ...new Set(brazilianChannels.map(c => c.category))];

export default function TV() {
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [activeCategory, setActiveCategory] = useState("Todos");

  const filteredChannels = activeCategory === "Todos" 
    ? brazilianChannels 
    : brazilianChannels.filter(c => c.category === activeCategory);

  return (
    <div className="min-h-screen bg-dark pb-20">
      <Header title="TV ao Vivo" />
      
      <div className="px-4 py-6">
        {/* Title Section */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/60">
            <Tv2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">TV ao Vivo</h1>
            <p className="text-sm text-muted-foreground">Canais abertos brasileiros</p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all ${
                activeCategory === category
                  ? "bg-primary text-white"
                  : "bg-card text-muted-foreground hover:bg-card/80"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Channels Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {filteredChannels.map((channel, index) => (
            <motion.button
              key={channel.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedChannel(channel)}
              className="group relative overflow-hidden rounded-2xl bg-card p-1"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${channel.color} opacity-0 transition-opacity group-hover:opacity-20`} />
              
              <div className="relative flex flex-col items-center gap-2 rounded-xl bg-card p-4 transition-transform group-hover:scale-[0.98]">
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${channel.color} text-3xl shadow-lg`}>
                  {channel.logo}
                </div>
                <div className="text-center">
                  <p className="font-semibold text-white line-clamp-1">{channel.name}</p>
                  <p className="text-xs text-muted-foreground">{channel.category}</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-green-400">
                  <Radio className="h-3 w-3 animate-pulse" />
                  <span>AO VIVO</span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {selectedChannel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-4xl"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedChannel(null)}
                className="absolute -top-12 right-0 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <X className="h-5 w-5" />
                <span>Fechar</span>
              </button>

              {/* Channel Info */}
              <div className="mb-4 flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${selectedChannel.color} text-2xl`}>
                  {selectedChannel.logo}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedChannel.name}</h2>
                  <p className="text-sm text-muted-foreground">{selectedChannel.category}</p>
                </div>
                <div className="ml-auto flex items-center gap-1 rounded-full bg-red-500/20 px-3 py-1 text-sm text-red-400">
                  <Radio className="h-3 w-3 animate-pulse" />
                  <span>AO VIVO</span>
                </div>
              </div>

              {/* Video Player */}
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl">
                <video
                  src={selectedChannel.streamUrl}
                  controls
                  autoPlay
                  className="h-full w-full"
                  poster=""
                >
                  <source src={selectedChannel.streamUrl} type="application/x-mpegURL" />
                  Seu navegador não suporta vídeo HTML5.
                </video>
              </div>

              {/* Alternative: Use iframe for HLS streams */}
              <div className="mt-4 text-center text-sm text-muted-foreground">
                <p>Se o vídeo não carregar, o stream pode estar temporariamente indisponível.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}

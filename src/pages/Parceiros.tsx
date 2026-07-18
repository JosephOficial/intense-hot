import { useNavigate } from "react-router-dom";
import { ArrowLeft, Instagram, Youtube, Facebook, Twitter, Globe, Music2 } from "lucide-react";
import { usePartners, type Partner } from "@/hooks/partners/usePartners";

const socialIcon = (key: string) => {
  switch (key) {
    case "instagram": return <Instagram className="h-4 w-4" />;
    case "tiktok": return <Music2 className="h-4 w-4" />;
    case "youtube": return <Youtube className="h-4 w-4" />;
    case "facebook": return <Facebook className="h-4 w-4" />;
    case "x_twitter": return <Twitter className="h-4 w-4" />;
    case "kwai": return <span className="text-[10px] font-bold">K</span>;
    default: return <Globe className="h-4 w-4" />;
  }
};

function PartnerFullCard({ partner }: { partner: Partner }) {
  const socials: { key: string; url: string; label: string }[] = [];
  (["instagram","tiktok","youtube","facebook","x_twitter","kwai"] as const).forEach((k) => {
    const url = partner[k];
    if (url) socials.push({ key: k, url, label: k });
  });
  partner.outras_redes?.forEach((o, i) => {
    if (o.url) socials.push({ key: `outra-${i}`, url: o.url, label: o.nome || "Link" });
  });

  return (
    <article className="rounded-2xl overflow-hidden bg-card/60 backdrop-blur-sm border border-white/10 shadow-lg">
      <div className="aspect-square w-full overflow-hidden bg-muted">
        {partner.foto ? (
          <img src={partner.foto} alt={partner.nome} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-5xl font-bold text-muted-foreground">
            {partner.nome.charAt(0)}
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-base font-bold text-white truncate">{partner.nome}</h3>
        {partner.descricao && (
          <p className="text-xs text-white/70 mt-1 line-clamp-3">{partner.descricao}</p>
        )}
        {socials.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {socials.map((s) => (
              <a
                key={s.key}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${partner.nome} - ${s.label}`}
                className="h-8 w-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-primary hover:text-primary-foreground text-white transition-all"
              >
                {socialIcon(s.key.startsWith("outra") ? "other" : s.key)}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Parceiros() {
  const navigate = useNavigate();
  const { data: partners = [], isLoading } = usePartners();

  return (
    <div className="min-h-screen bg-dark pb-24">
      <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-dark/90 backdrop-blur border-b border-white/10">
        <button
          onClick={() => navigate(-1)}
          aria-label="Voltar"
          className="h-9 w-9 flex items-center justify-center rounded-full hover:bg-white/10 text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-white">Parceiros</h1>
      </header>

      <main className="px-4 pt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : partners.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-white/60">
            Nenhum parceiro cadastrado ainda.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {partners.map((p) => (
              <PartnerFullCard key={p.id} partner={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

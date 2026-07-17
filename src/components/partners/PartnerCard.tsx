import { memo } from "react";
import { Instagram, Youtube, Facebook, Twitter, Globe, Music2 } from "lucide-react";
import type { Partner } from "@/hooks/partners/usePartners";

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

const socialLabel: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
  x_twitter: "X (Twitter)",
  kwai: "Kwai",
};

export const PartnerCard = memo(function PartnerCard({ partner }: { partner: Partner }) {
  const socials: { key: string; url: string; label: string }[] = [];
  (["instagram","tiktok","youtube","facebook","x_twitter","kwai"] as const).forEach((k) => {
    const url = partner[k];
    if (url) socials.push({ key: k, url, label: socialLabel[k] });
  });
  partner.outras_redes?.forEach((o, i) => {
    if (o.url) socials.push({ key: `outra-${i}`, url: o.url, label: o.nome || "Link" });
  });

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm border border-white/10 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
      <div className="aspect-[4/5] w-full overflow-hidden bg-muted">
        {partner.foto ? (
          <img
            src={partner.foto}
            alt={partner.nome}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-4xl font-bold text-muted-foreground">
            {partner.nome.charAt(0)}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className="text-lg font-bold text-white drop-shadow">{partner.nome}</h3>
        {partner.descricao && (
          <p className="text-xs text-white/80 line-clamp-2 mt-0.5">{partner.descricao}</p>
        )}
        {socials.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {socials.map((s) => (
              <a
                key={s.key}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${partner.nome} no ${s.label}`}
                className="h-8 w-8 flex items-center justify-center rounded-full bg-white/15 hover:bg-primary hover:text-primary-foreground text-white backdrop-blur-sm transition-all"
              >
                {socialIcon(s.key.startsWith("outra") ? "other" : s.key)}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

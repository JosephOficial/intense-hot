import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

// Busca listas M3U e testa os links no servidor (sem CORS / bloqueio do navegador).
const DEFAULT_SOURCES = ['https://iptv-org.github.io/iptv/countries/br.m3u'];
const TIME_BUDGET_MS = 90_000;
const CONCURRENCY = 25;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

interface Found { name: string; logo: string; streamUrl: string; category: string }

function parseM3U(content: string): Found[] {
  const out: Found[] = [];
  let name = '', logo = '', category = 'Importado';
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#EXTINF')) {
      name = line.match(/,(.+)$/)?.[1]?.trim() ?? '';
      logo = line.match(/tvg-logo="([^"]*)"/)?.[1] ?? '';
      category = (line.match(/group-title="([^"]*)"/)?.[1] ?? 'Importado').split(';')[0] || 'Importado';
      continue;
    }
    if (line.startsWith('#')) continue;
    if (line.startsWith('http')) {
      out.push({ name: name || 'Canal', logo, streamUrl: line, category });
      name = ''; logo = ''; category = 'Importado';
    }
  }
  return out;
}

async function isAlive(url: string): Promise<boolean> {
  if (!url.startsWith('https://')) return false; // HTTP nunca toca em site HTTPS
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(7000),
      headers: { 'User-Agent': 'Mozilla/5.0', Range: 'bytes=0-2047' },
      redirect: 'follow',
    });
    if (!res.ok && res.status !== 206) { await res.body?.cancel(); return false; }
    const ct = res.headers.get('content-type') ?? '';
    if (url.includes('.m3u8') || ct.includes('mpegurl')) {
      const text = (await res.text()).slice(0, 2048);
      return text.includes('#EXTM3U');
    }
    await res.body?.cancel();
    return true;
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const started = Date.now();
  try {
    const body = await req.json().catch(() => ({}));
    const checkUrls: string[] = Array.isArray(body?.checkUrls)
      ? body.checkUrls.filter((u: unknown) => typeof u === 'string' && u.length < 2000).slice(0, 2000)
      : [];
    const extraSources: string[] = Array.isArray(body?.sources)
      ? body.sources.filter((u: unknown) => typeof u === 'string' && /^https?:\/\//.test(u as string)).slice(0, 20)
      : [];

    // 1) Baixa as listas
    const candidates: Found[] = [];
    for (const src of [...DEFAULT_SOURCES, ...extraSources]) {
      try {
        const res = await fetch(src, { signal: AbortSignal.timeout(15000) });
        if (res.ok) candidates.push(...parseM3U(await res.text()));
      } catch (e) { console.warn('source failed', src, e); }
    }
    const known = new Set(checkUrls);
    const seen = new Set<string>();
    const newCandidates = candidates.filter((c) => {
      if (known.has(c.streamUrl) || seen.has(c.streamUrl) || !c.streamUrl.startsWith('https://')) return false;
      seen.add(c.streamUrl);
      return true;
    });

    // 2) Testa tudo em paralelo, com limite de tempo
    const jobs: { url: string; kind: 'check' | 'new'; idx: number }[] = [
      ...checkUrls.map((url, idx) => ({ url, kind: 'check' as const, idx })),
      ...newCandidates.map((c, idx) => ({ url: c.streamUrl, kind: 'new' as const, idx })),
    ];
    const deadUrls: string[] = [];
    const found: Found[] = [];
    let cursor = 0;
    const worker = async () => {
      while (cursor < jobs.length && Date.now() - started < TIME_BUDGET_MS) {
        const job = jobs[cursor++];
        const ok = await isAlive(job.url);
        if (job.kind === 'check' && !ok) deadUrls.push(job.url);
        if (job.kind === 'new' && ok) found.push(newCandidates[job.idx]);
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));

    return json({ found, deadUrls, checked: Math.min(cursor, jobs.length), total: jobs.length });
  } catch (err) {
    console.error('sync-tv-channels error:', err);
    return json({ error: String(err instanceof Error ? err.message : err) }, 500);
  }
});

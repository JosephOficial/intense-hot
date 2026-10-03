import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

// Busca de músicas via catálogo público do iTunes (sem chave, com prévia de 30s).
// A API do Spotify passou a exigir conta Premium do dono do app.
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const q = typeof body?.q === 'string' ? body.q.trim().slice(0, 200) : '';
    if (!q) return json({ error: 'Informe um termo de busca' }, 400);

    const url = `https://itunes.apple.com/search?media=music&entity=song&limit=20&country=BR&term=${encodeURIComponent(q)}`;
    const res = await fetch(url);
    if (!res.ok) {
      const details = await res.text();
      console.error(`Music search failed [${res.status}]: ${details}`);
      return json({ error: 'Falha na busca de músicas', status: res.status }, 502);
    }

    const data = await res.json();
    const tracks = (data?.results ?? []).map((t: any) => ({
      id: String(t.trackId),
      name: t.trackName,
      artist: t.artistName,
      album: t.collectionName ?? '',
      cover: typeof t.artworkUrl100 === 'string' ? t.artworkUrl100.replace('100x100', '300x300') : null,
      preview: t.previewUrl ?? null,
      url: `https://open.spotify.com/search/${encodeURIComponent(`${t.trackName} ${t.artistName}`)}`,
    }));

    return json({ tracks });
  } catch (err) {
    console.error('music search error:', err);
    return json({ error: String(err instanceof Error ? err.message : err) }, 500);
  }
});

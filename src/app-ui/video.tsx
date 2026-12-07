'use client';

/** Vídeo do exercício gravado pelo personal: YouTube, Vimeo, Google Drive, Instagram ou arquivo .mp4. */

import { ExternalLink, PlayCircle } from 'lucide-react';

type Kind = { type: 'iframe'; src: string; vertical?: boolean } | { type: 'file'; src: string } | { type: 'link'; src: string } | null;

/** Lê o link e monta o player só a partir do código do vídeo (nunca usa o link cru num iframe). */
export function parseVideo(url: string): Kind {
  const u = url.trim();
  if (!u) return null;
  let x: URL;
  try {
    x = new URL(u);
  } catch {
    return null;
  }
  if (x.protocol !== 'https:' && x.protocol !== 'http:') return null;
  const host = x.hostname.replace(/^www\.|^m\./, '');
  const id = (v: string | null | undefined) => (v && /^[\w-]{4,40}$/.test(v) ? v : null);

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const shorts = x.pathname.match(/^\/(shorts|embed|live)\/([\w-]+)/);
    const v = id(shorts?.[2] ?? x.searchParams.get('v'));
    if (v) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${v}?rel=0&playsinline=1`, vertical: shorts?.[1] === 'shorts' };
  }
  if (host === 'youtu.be') {
    const v = id(x.pathname.slice(1));
    if (v) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${v}?rel=0&playsinline=1` };
  }
  if (host === 'vimeo.com') {
    const v = x.pathname.match(/^\/(\d{5,12})/)?.[1];
    if (v) return { type: 'iframe', src: `https://player.vimeo.com/video/${v}` };
  }
  if (host === 'drive.google.com') {
    const v = id(x.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ?? x.searchParams.get('id'));
    if (v) return { type: 'iframe', src: `https://drive.google.com/file/d/${v}/preview` };
  }
  if (host === 'instagram.com') {
    const m = x.pathname.match(/^\/(reel|reels|p|tv)\/([\w-]+)/);
    if (m && id(m[2])) return { type: 'iframe', src: `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed`, vertical: true };
  }
  if (/\.(mp4|webm|mov|m4v)$/i.test(x.pathname)) return { type: 'file', src: x.href };
  return { type: 'link', src: x.href };
}

export function VideoPlayer({ url }: { url: string }) {
  const v = parseVideo(url);
  if (!v)
    return (
      <div className="grid aspect-video w-full place-items-center rounded-2xl border border-dashed border-white/10 bg-[#0F0F13] px-6 text-center">
        <div>
          <PlayCircle className="mx-auto h-10 w-10 text-[#52525B]" />
          <p className="mt-2 text-sm font-semibold text-[#A1A1AA]">Seu personal ainda não colocou o vídeo deste exercício.</p>
          <p className="mt-1 text-xs text-[#71717A]">Na dúvida da execução, chame seu personal no WhatsApp.</p>
        </div>
      </div>
    );
  if (v.type === 'file') return <video src={v.src} controls playsInline className="aspect-video w-full rounded-2xl bg-black" />;
  if (v.type === 'link')
    return (
      <a
        href={v.src}
        target="_blank"
        rel="noreferrer"
        className="grid aspect-video w-full place-items-center rounded-2xl bg-[linear-gradient(145deg,color-mix(in_srgb,var(--tc)_30%,#0F0F13),#0F0F13)] text-center"
      >
        <span>
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--tc)] text-white">
            <ExternalLink className="h-6 w-6" />
          </span>
          <span className="mt-2 block text-sm font-semibold">Abrir vídeo</span>
        </span>
      </a>
    );
  return (
    <div className={`mx-auto w-full overflow-hidden rounded-2xl bg-black ${v.vertical ? 'aspect-[9/16] max-h-[62dvh] max-w-[340px]' : 'aspect-video'}`}>
      <iframe
        src={v.src}
        title="Vídeo do exercício"
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}

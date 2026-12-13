import React, { useEffect, useState } from 'react';
import { Car } from 'lucide-react';

const imageCache = new Map();

async function fetchWikimediaFallback(carName) {
  const clean = String(carName || '').split('—')[0].trim();
  if (!clean) return null;
  if (imageCache.has(clean)) return imageCache.get(clean);

  try {
    const res = await fetch('/api/car-image?name=' + encodeURIComponent(clean));
    if (!res.ok) return null;
    const data = await res.json();
    const url = data.heroImageUrl || null;
    imageCache.set(clean, url);
    return url;
  } catch {
    return null;
  }
}

  const apiUrl = 'https://commons.' + 'wikimedia.org/w/api.php?' + params.toString();
const res = await fetch(apiUrl);
    if (!res.ok) return null;

    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    const match = pages.find((p) => {
      const mime = String(p?.imageinfo?.[0]?.mime || '');
      return mime.startsWith('image/') && !mime.includes('svg');
    });

    const url = match?.imageinfo?.[0]?.thumburl || match?.imageinfo?.[0]?.url || null;
    imageCache.set(clean, url);
    return url;
  } catch {
    return null;
  }
}

export function CarImage({ src, alt, className = '', aspectClass = 'aspect-[16/10]' }) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [triedFallback, setTriedFallback] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setTriedFallback(false);
    setFailed(false);

    if (!src && alt) {
      fetchWikimediaFallback(alt).then((url) => {
        if (url) setCurrentSrc(url);
        else setFailed(true);
      });
    }
  }, [src, alt]);

  const handleError = async () => {
    if (!triedFallback && alt) {
      setTriedFallback(true);
      const fallbackUrl = await fetchWikimediaFallback(alt);
      if (fallbackUrl && fallbackUrl !== currentSrc) {
        setCurrentSrc(fallbackUrl);
        return;
      }
    }
    setFailed(true);
  };

  if (!currentSrc || failed) {
    return (
      <div
        className={`${aspectClass} ${className} flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-zinc-500 border border-zinc-800/80`}
      >
        <Car className="h-10 w-10 text-amber-500/50 mb-2" />
        <span className="text-xs font-medium tracking-wide uppercase text-zinc-500 px-4 text-center">
          {alt || 'Archival Vehicle Image'}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} overflow-hidden bg-zinc-950 ${className}`}>
      <img
        src={currentSrc}
        alt={alt}
        loading="lazy"
        onError={handleError}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}

import React, { useState } from 'react';
import { Car } from 'lucide-react';

export function CarImage({ src, alt, className = '', aspectClass = 'aspect-[16/10]' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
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
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}
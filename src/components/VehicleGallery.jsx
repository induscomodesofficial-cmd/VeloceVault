import React, { useEffect, useState } from 'react';
import { Camera, ExternalLink, Maximize2, X, Info } from 'lucide-react';
import { CarImage } from './CarImage';

const DEFAULT_ANGLES = [
  { angle: 'front', label: 'Front / Exterior', keywords: '' },
  { angle: 'rear', label: 'Rear Three-Quarter', keywords: 'rear' },
  { angle: 'side', label: 'Side Profile', keywords: 'side' },
  { angle: 'interior', label: 'Interior Cabin', keywords: 'interior' },
  { angle: 'dashboard', label: 'Dashboard & Cockpit', keywords: 'cockpit' },
  { angle: 'engine_bay', label: 'Engine Bay', keywords: 'engine' },
];

function cleanName(name) {
  return String(name || '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

async function fetchLiveWikimediaAngle(query) {
  try {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      origin: '*',
      generator: 'search',
      gsrsearch: `${query} filetype:bitmap`,
      gsrnamespace: '6',
      gsrlimit: '5',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime',
      iiurlwidth: '960',
    });
    const apiUrl = 'https://commons.' + 'wikimedia.org/w/api.php?' + params.toString();
const res = await fetch(apiUrl);
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    return pages
      .map((p) => {
        const info = p?.imageinfo?.[0];
        if (!info || !String(info.mime || '').startsWith('image/') || String(info.mime).includes('svg')) {
          return null;
        }
        const rawAuthor = info.extmetadata?.Artist?.value || 'Wikimedia Commons';
        const author = rawAuthor.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
        const license = info.extmetadata?.LicenseShortName?.value || 'Public License';
        return {
          url: info.thumburl || info.url,
          fullUrl: info.thumburl || info.url,
          sourceUrl: info.descriptionurl,
          attribution: `${author} (${license}) via Wikimedia Commons`,
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function VehicleGallery({ vehicleName, gallery = [], heroImageUrl }) {
  const [liveGallery, setLiveGallery] = useState([]);
  const [fetching, setFetching] = useState(false);

  const hasValidProvidedGallery =
    gallery.length > 0 && gallery.some((g) => g.available && g.url);

  useEffect(() => {
    let active = true;
    if (hasValidProvidedGallery || !vehicleName) {
      setLiveGallery([]);
      return;
    }

        async function loadImages() {
      setFetching(true);
      try {
        const res = await fetch('/api/car-image?name=' + encodeURIComponent(vehicleName));
        const data = res.ok ? await res.json() : { gallery: [] };
        if (active) setLiveGallery(data.gallery || []);
      } catch {
        if (active) setLiveGallery([]);
      } finally {
        if (active) setFetching(false);
      }
    }

      if (!active) return;
      const used = new Set();
      const built = DEFAULT_ANGLES.map((spec, idx) => {
        const pool = [...angleResults[idx], ...fallbackResults];
        const match = pool.find((item) => !used.has(item.url));
        if (match) {
          used.add(match.url);
          return {
            angle: spec.angle,
            label: spec.label,
            available: true,
            url: match.url,
            fullUrl: match.fullUrl,
            sourceUrl: match.sourceUrl,
            attribution: match.attribution,
          };
        }
        return {
          angle: spec.angle,
          label: spec.label,
          available: false,
          url: null,
          attribution: 'No public Wikimedia Commons photograph found for this view.',
        };
      });

      setLiveGallery(built);
      setFetching(false);
    }

    loadImages();
    return () => {
      active = false;
    };
  }, [vehicleName, hasValidProvidedGallery]);

  const slots = hasValidProvidedGallery
    ? gallery
    : liveGallery.length > 0
      ? liveGallery
      : DEFAULT_ANGLES.map((slot) => ({
          ...slot,
          available: false,
          url: null,
          attribution: fetching
            ? 'Loading verified photographs from Wikimedia Commons...'
            : 'Searching Wikimedia Commons...',
        }));

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    const firstAvailable = slots.findIndex((s) => s.available);
    if (firstAvailable >= 0) setSelectedIndex(firstAvailable);
  }, [liveGallery.length, gallery.length]);

  const active = slots[selectedIndex] || slots[0];

  return (
    <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-bold">Vehicle Photographic Gallery</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <Info className="h-3.5 w-3.5 text-amber-500" />
          Static public photography only (no simulated 360° claims)
        </span>
      </div>

      {/* Main Active Stage */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950">
        {active?.available && active?.url ? (
          <>
            <CarImage
              src={active.url}
              alt={`${vehicleName} — ${active.label}`}
              aspectClass="aspect-[16/9]"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Expand image"
              className="absolute top-3 right-3 rounded-lg bg-black/75 p-2 text-white hover:bg-amber-500 hover:text-black transition-colors"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </>
        ) : (
          <div className="aspect-[16/9] flex flex-col items-center justify-center p-6 text-center text-zinc-400">
            <Camera className="h-10 w-10 text-zinc-600 mb-2" />
            <p className="text-sm font-semibold text-zinc-300">{active?.label}</p>
            <p className="mt-1 max-w-md text-xs text-zinc-500">
              {active?.attribution || 'No public photograph available for this view.'}
            </p>
          </div>
        )}
      </div>

      {/* Attribution Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          <strong className="text-zinc-700 dark:text-zinc-200">{active?.label}:</strong>{' '}
          {active?.attribution}
        </span>
        {active?.sourceUrl && (
          <a
            href={active.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-amber-500 hover:underline"
          >
            Source Attribution <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {/* 6 Angle Selectors */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
        {slots.map((slot, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={slot.angle}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`group overflow-hidden rounded-xl border text-left transition-all ${
                isSelected
                  ? 'border-amber-500 ring-2 ring-amber-500/30'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
              }`}
            >
              <div className="aspect-[16/10] bg-zinc-950 overflow-hidden">
                {slot.available && slot.url ? (
                  <img
                    src={slot.url}
                    alt={slot.label}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-[10px] text-zinc-500 px-1 text-center">
                    {fetching ? '...' : 'No Image'}
                  </div>
                )}
              </div>
              <div className="px-2 py-1.5 text-[11px] font-medium truncate bg-zinc-50 dark:bg-obsidian-950">
                {slot.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && active?.url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 rounded-full bg-zinc-800 p-2 text-white hover:bg-amber-500 hover:text-black"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={active.fullUrl || active.url}
              alt={`${vehicleName} — ${active.label}`}
              className="max-h-[82vh] w-full object-contain rounded-xl"
            />
            <p className="mt-3 text-center text-xs text-zinc-300">{active.attribution}</p>
          </div>
        </div>
      )}
    </section>
  );
}

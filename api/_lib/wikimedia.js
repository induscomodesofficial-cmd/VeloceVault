const COMMONS_ENDPOINT = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = 'VeloceVaultBot/2.0 (https://github.com; contact@velocevault.app)';

const ANGLE_SPECS = [
  { angle: 'front', label: 'Front / Exterior', keywords: '' },
  { angle: 'rear', label: 'Rear Three-Quarter', keywords: 'rear' },
  { angle: 'side', label: 'Side Profile', keywords: 'side' },
  { angle: 'interior', label: 'Interior Cabin', keywords: 'interior' },
  { angle: 'dashboard', label: 'Dashboard & Cockpit', keywords: 'cockpit' },
  { angle: 'engine_bay', label: 'Engine Bay', keywords: 'engine' },
];

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanVehicleQuery(name) {
  return String(name || '')
    .replace(/\([^)]*\)/g, '') // brackets jaise (992) hata dein taake Wikimedia par zyada results milein
    .replace(/\s+/g, ' ')
    .trim();
}

async function searchCommonsImage(searchQuery) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      origin: '*',
      generator: 'search',
      gsrsearch: `${searchQuery} filetype:bitmap`,
      gsrnamespace: '6',
      gsrlimit: '6',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime',
      iiurlwidth: '960', // Standard Wikimedia cached size (1280 aksar block hota hai)
    });

    const response = await fetch(`${COMMONS_ENDPOINT}?${params.toString()}`, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) return [];
    const payload = await response.json();
    const pages = Object.values(payload?.query?.pages || {});

    return pages
      .map((page) => {
        const info = page?.imageinfo?.[0];
        if (!info) return null;
        const mime = String(info.mime || '');
        if (!mime.startsWith('image/') || mime.includes('svg')) return null;

        const meta = info.extmetadata || {};
        const author = stripHtml(meta.Artist?.value) || 'Wikimedia Commons Contributor';
        const license = stripHtml(meta.LicenseShortName?.value) || 'Public / Wikimedia License';

        return {
          title: page.title || '',
          url: info.thumburl || info.url,
          fullUrl: info.thumburl || info.url,
          sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || '')}`,
          author: author.slice(0, 120),
          license: license.slice(0, 80),
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchVehicleGallery(vehicleName) {
  if (!vehicleName) return [];

  const cleanName = cleanVehicleQuery(vehicleName);

  const results = await Promise.all(
    ANGLE_SPECS.map((spec) =>
      searchCommonsImage(spec.keywords ? `${cleanName} ${spec.keywords}` : cleanName)
    )
  );

  const generalResults = await searchCommonsImage(cleanName);
  const usedUrls = new Set();

  return ANGLE_SPECS.map((spec, index) => {
    const candidates = [...results[index], ...generalResults];
    const uniqueMatch = candidates.find((item) => !usedUrls.has(item.url));

    if (uniqueMatch) {
      usedUrls.add(uniqueMatch.url);
      return {
        angle: spec.angle,
        label: spec.label,
        available: true,
        url: uniqueMatch.url,
        fullUrl: uniqueMatch.fullUrl,
        sourceUrl: uniqueMatch.sourceUrl,
        author: uniqueMatch.author,
        license: uniqueMatch.license,
        attribution: `${uniqueMatch.author} (${uniqueMatch.license}) via Wikimedia Commons`,
        isAngleExact: results[index].some((r) => r.url === uniqueMatch.url),
      };
    }

    return {
      angle: spec.angle,
      label: spec.label,
      available: false,
      url: null,
      fullUrl: null,
      sourceUrl: null,
      author: null,
      license: null,
      attribution: 'No verified public Wikimedia Commons photograph found for this angle.',
      isAngleExact: false,
    };
  });
}

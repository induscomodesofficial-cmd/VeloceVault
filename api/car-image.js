import { fetchVehicleGallery } from './_lib/wikimedia.js';

export default async function handler(req, res) {
  const name = String(req.query.name || '').trim();
  if (!name) {
    return res.status(400).json({ error: 'Vehicle name required' });
  }

  try {
    const gallery = await fetchVehicleGallery(name);
    const heroImageUrl = gallery.find((img) => img.available)?.url || null;
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');
    return res.status(200).json({ heroImageUrl, gallery });
  } catch {
    return res.status(200).json({ heroImageUrl: null, gallery: [] });
  }
}

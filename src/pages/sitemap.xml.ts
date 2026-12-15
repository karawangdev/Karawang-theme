import type { APIRoute } from 'astro';
import { SITE_ORIGIN } from '../data/themeCatalog';

export const prerender = true;

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_ORIGIN}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${SITE_ORIGIN}/assets/sanggabuana.jpg</image:loc>
      <image:title>Karawang: Sanggabuana (Dark Theme) | KarawangDev</image:title>
    </image:image>
    <image:image>
      <image:loc>${SITE_ORIGIN}/assets/pakisjaya.jpg</image:loc>
      <image:title>Karawang: Pakisjaya (Light Theme) | KarawangDev</image:title>
    </image:image>
    <image:image>
      <image:loc>${SITE_ORIGIN}/assets/industrial.jpg</image:loc>
      <image:title>Karawang: Industrial (Dark Theme) | KarawangDev</image:title>
    </image:image>
  </url>
  <url>
    <loc>${SITE_ORIGIN}/preview</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SITE_ORIGIN}/ports</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SITE_ORIGIN}/docs</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

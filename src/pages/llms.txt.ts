import type { APIRoute } from 'astro';
import { REPO_URL, SITE_ORIGIN, THEME_PORTS, VARIANTS } from '../data/themeCatalog';

export const prerender = true;

export const GET: APIRoute = () => {
  const variantLines = VARIANTS.map(
    (v) => `- **${v.displayName}** (\`${v.type}\`, ${v.elevation}): ${v.region} — ${v.weather}`
  ).join('\n');

  const portLines = THEME_PORTS.map((p) => `- **${p.name}** (${p.category}): ${p.description}`).join('\n');

  const body = `# Karawang Theme

> Dual-climate developer color system resmi dari KarawangDev: Karawang: Sanggabuana (Dark · 1,291 mdpl) & Karawang: Pakisjaya (Light · 0 mdpl).

- Website: ${SITE_ORIGIN}/
- Live Preview & Tokens: ${SITE_ORIGIN}/preview
- Ports Catalog: ${SITE_ORIGIN}/ports
- Installation Docs: ${SITE_ORIGIN}/docs
- CSS Endpoint: ${SITE_ORIGIN}/ports/css/karawang.css
- Sitemap: ${SITE_ORIGIN}/sitemap.xml
- GitHub Repository: ${REPO_URL}
- Parent Community: https://karawangdev.com/
- Font Companion: https://font.karawangdev.com/

## Varian Warna
${variantLines}

## Ports Tersedia
${portLines}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

import { company } from "@/config/company";
import { siteConfig } from "@/config/site";
import { getPublishedNewsEntries } from "@/lib/blog/public-blog";
import { escapeXml, xmlResponse } from "@/lib/seo/xml";

export const revalidate = 300;

export async function GET() {
  const entries = await getPublishedNewsEntries();
  return xmlResponse(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${entries
      .filter((entry) => entry.published_at)
      .map(
        (entry) =>
          `<url><loc>${escapeXml(`${siteConfig.url}/blog/${entry.slug}`)}</loc><news:news><news:publication><news:name>${escapeXml(company.name)}</news:name><news:language>en</news:language></news:publication><news:publication_date>${escapeXml(entry.published_at ?? "")}</news:publication_date><news:title>${escapeXml(entry.title)}</news:title></news:news></url>`,
      )
      .join("")}</urlset>`,
  );
}

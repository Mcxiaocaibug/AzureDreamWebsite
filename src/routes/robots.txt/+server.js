import { SITE } from "$lib/site";

export const prerender = true;

export function GET() {
  const body = ["User-Agent: *", "Allow: /", "", `Sitemap: ${SITE.url}/sitemap.xml`, ""].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain" }
  });
}

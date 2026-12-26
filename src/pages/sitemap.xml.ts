import type { APIRoute } from "astro";
import { pages, path } from "../data/pages";
import { company } from "../data/company";
export const GET: APIRoute = ({ site }) =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
      pages
        .flatMap((p) =>
          company.languages.map(
            (lang) =>
              "<url><loc>" +
              new URL(path(lang, p.id), site).href +
              "</loc>" +
              company.languages
                .map(
                  (l) =>
                    '<xhtml:link rel="alternate" hreflang="' +
                    l +
                    '" href="' +
                    new URL(path(l, p.id), site).href +
                    '"/>',
                )
                .join("") +
              "</url>",
          ),
        )
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );

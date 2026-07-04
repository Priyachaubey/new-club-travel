import type { MetadataRoute } from "next";

const BASE_URL = process.env.APP_BASE_URL || "https://clubradiant.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/admin/", "/api/", "/auth/", "/booking/", "/visa/verify/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}

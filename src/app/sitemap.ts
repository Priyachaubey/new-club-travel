import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const BASE_URL = process.env.APP_BASE_URL || "https://clubradiant.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [packages, destinations, experiences, blogPosts] = await Promise.all([
    prisma.package.findMany({ where: { deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.destination.findMany({ where: { deletedAt: null }, select: { slug: true, createdAt: true } }),
    prisma.experience.findMany({ where: { deletedAt: null }, select: { slug: true, createdAt: true } }),
    prisma.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/destinations`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/packages`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/experiences`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/properties`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/visa`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/gallery`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${BASE_URL}/blog`, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE_URL}/corporate`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/gift-cards`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/faq`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/testimonials`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const packageRoutes: MetadataRoute.Sitemap = packages.map((p) => ({
    url: `${BASE_URL}/packages/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const destinationRoutes: MetadataRoute.Sitemap = destinations.map((d) => ({
    url: `${BASE_URL}/destinations/${d.slug}`,
    lastModified: d.createdAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const experienceRoutes: MetadataRoute.Sitemap = experiences.map((e) => ({
    url: `${BASE_URL}/experiences/${e.slug}`,
    lastModified: e.createdAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((b) => ({
    url: `${BASE_URL}/blog/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...packageRoutes, ...destinationRoutes, ...experienceRoutes, ...blogRoutes];
}

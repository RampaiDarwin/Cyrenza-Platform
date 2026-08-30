import type { MetadataRoute } from "next";

const baseUrl = "https://www.cyrenza.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: baseUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${baseUrl}/company/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/careers`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/partnerships`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact/sales`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/legal`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/cookies`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/ai-policy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

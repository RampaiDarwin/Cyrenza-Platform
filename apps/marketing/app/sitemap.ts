import type { MetadataRoute } from "next";

const baseUrl = "https://www.cyrenza.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: baseUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${baseUrl}/partnerships`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact-sales`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/legal`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/website-terms-of-use`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/cookie-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/legal/professional-authority-and-ai-policy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

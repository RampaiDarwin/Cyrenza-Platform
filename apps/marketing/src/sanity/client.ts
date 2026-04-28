import { createClient } from "next-sanity";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2024-01-01";
const studioUrl = process.env.NEXT_PUBLIC_SANITY_STUDIO_URL;
const readToken = process.env.SANITY_API_READ_TOKEN;

if (!projectId) {
  throw new Error("Missing env var: NEXT_PUBLIC_SANITY_PROJECT_ID");
}
if (!dataset) {
  throw new Error("Missing env var: NEXT_PUBLIC_SANITY_DATASET");
}

const isProduction = process.env.NODE_ENV === "production";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: isProduction,
  perspective: "published",
  stega: {
    studioUrl: studioUrl ?? "/",
  },
});

export const draftClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: "previewDrafts",
  token: readToken,
  stega: {
    studioUrl: studioUrl ?? "/",
  },
});

export const getClient = (preview = false) =>
  preview && readToken ? draftClient : client;

export const sanityConfig = { projectId, dataset, studioUrl } as const;

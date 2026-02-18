import { createClient } from "next-sanity";

export const client = createClient({
  projectId: "xd855z6c",
  dataset: "production",
  apiVersion: "2024-01-01",
  useCdn: false,
});

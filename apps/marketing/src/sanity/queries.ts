import { defineQuery } from "next-sanity";

export const POSTS_QUERY = defineQuery(`*[
  _type == "post"
  && defined(slug.current)
] | order(publishedAt desc)[0...12]{
  _id,
  title,
  slug,
  publishedAt,
  excerpt,
  image,
  "author": author->{ _id, name, slug, image },
  "categories": categories[]->{ _id, title, slug }
}`);

export const POST_BY_SLUG_QUERY = defineQuery(`*[
  _type == "post" && slug.current == $slug
][0]{
  _id,
  _type,
  title,
  slug,
  publishedAt,
  excerpt,
  image,
  body,
  seo,
  "author": author->{ _id, name, slug, image, bio },
  "categories": categories[]->{ _id, title, slug }
}`);

export const POST_SLUGS_QUERY = defineQuery(`*[
  _type == "post" && defined(slug.current)
]{ "slug": slug.current }`);

export const LANDING_SECTIONS_BY_PAGE_QUERY = defineQuery(`*[
  _type == "landingPageSection" && page == $page
] | order(order asc){
  _id,
  page,
  order,
  heading,
  subheading,
  body,
  cta,
  image
}`);

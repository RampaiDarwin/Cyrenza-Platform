"use client";

import { PolicyDocument } from "@/components/legal/PolicyDocument";
import { cookiePolicyMarkdown } from "@/content/legal/policies";

export function CookiePolicy() {
  return <PolicyDocument markdown={cookiePolicyMarkdown} />;
}

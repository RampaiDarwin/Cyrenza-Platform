"use client";

import { PolicyDocument } from "@/components/legal/PolicyDocument";
import { professionalAuthorityPolicyMarkdown } from "@/content/legal/policies";

export function AIPolicy() {
  return <PolicyDocument markdown={professionalAuthorityPolicyMarkdown} />;
}

"use client";

import { PolicyDocument } from "@/components/legal/PolicyDocument";
import { privacyPolicyMarkdown } from "@/content/legal/policies";

export function PrivacyPolicy() {
  return <PolicyDocument markdown={privacyPolicyMarkdown} />;
}

"use client";

import { PolicyDocument } from "@/components/legal/PolicyDocument";
import { termsOfUseMarkdown } from "@/content/legal/policies";

export function TermsOfUse() {
  return <PolicyDocument markdown={termsOfUseMarkdown} />;
}

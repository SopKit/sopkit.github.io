"use client";

import DisclaimerBuilder from "@/components/tools/generators/DisclaimerBuilder";
import PrivacyPolicyBuilder from "@/components/tools/generators/PrivacyPolicyBuilder";
import TermsBuilder from "@/components/tools/generators/TermsBuilder";

export default function LegalTemplateGenerator({ kind = "privacy" }) {
  if (kind === "disclaimer") return <DisclaimerBuilder />;
  if (kind === "terms") return <TermsBuilder />;
  return <PrivacyPolicyBuilder />;
}

"use client";

import dynamic from "next/dynamic";

const WebsiteCostCalculator = dynamic(() => import("@/components/tools/business/WebsiteCostCalculator"));
const DomainNameGenerator = dynamic(() => import("@/components/tools/generators/DomainNameGenerator"));

export default function WebTools({ defaultTab = "domain" }) {
  return defaultTab === "cost" ? <WebsiteCostCalculator /> : <DomainNameGenerator />;
}

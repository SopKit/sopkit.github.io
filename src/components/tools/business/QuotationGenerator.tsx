"use client";

import dynamic from "next/dynamic";

/* Loaded as its own chunk so the other tools in NewHeroTools.tsx do not grow. */
const BusinessDocumentTool = dynamic(() => import("./BusinessDocumentTool"));

export function QuotationGenerator() {
	return <BusinessDocumentTool kind="quotation" toolId="quotation-generator" />;
}

import type { Metadata } from "next";
import { generateMetadata } from "@/lib/seo";
import PackagesGrid from "./PackagesGrid";

export const metadata: Metadata = generateMetadata({
	title: "SopKit Developer Packages — Zero-Dependency NPM Utilities",
	description: "18 typed @sopkit npm packages for Base64, UUID, CSV, dates, numbers, text, URLs, slugs, passwords and colors. Ships as both ESM and CommonJS.",
	path: "/packages",
	image: "/og-images/packages.png",
	keywords: ["npm packages", "@sopkit", "typescript utilities", "zero dependency", "base64", "uuid", "slug generator", "csv parser", "date formatting", "number formatting"],
});

export default function PackagesPage() {
	return <PackagesGrid />;
}

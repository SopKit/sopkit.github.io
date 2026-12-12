import type { Metadata } from "next";
import { generateMetadata } from "@/lib/seo";
import PackagesGrid from "./PackagesGrid";

export const metadata: Metadata = generateMetadata({
	title: "SopKit Developer Packages — Zero-Dependency NPM Utilities",
	description: "18 zero-dependency, strictly-typed @sopkit NPM packages: Base64, UUID, CSV, date, number, text, URL, slug, password, color and more. Native ESM + CJS dual-format, CDN-ready, ultra-light bundles.",
	path: "/packages",
	image: "/og-images/packages.png",
	keywords: ["npm packages", "@sopkit", "typescript utilities", "zero dependency", "base64", "uuid", "slug generator", "csv parser", "date formatting", "number formatting"],
});

export default function PackagesPage() {
	return <PackagesGrid />;
}

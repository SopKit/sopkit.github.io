import { buildCanonicalUrl } from "@/seo/canonical";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Blog & Guides | SopKit",
	description:
		"Guides and comparisons from SopKit: photo and PDF limits for forms, grades and percentages, loans and savings, JSON and other everyday file work.",
	openGraph: {
		title: "Blog & Guides | SopKit",
		description:
			"Guides and comparisons from SopKit: photo and PDF limits for forms, grades and percentages, loans and savings, JSON and other everyday file work.",
		url: buildCanonicalUrl("/blog"),
		siteName: "SopKit",
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		site: "@sopkit",
		title: "Blog & Guides | SopKit",
		description:
			"Guides and comparisons from SopKit: photo and PDF limits for forms, grades and percentages, loans and savings, JSON and other everyday file work.",
	},
};

export default function ContentGroupLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="min-h-screen flex flex-col bg-background selection:bg-primary/10">
			<div className="flex-1">{children}</div>
		</div>
	);
}

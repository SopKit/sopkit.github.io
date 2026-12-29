import type { Metadata } from "next";
import { generateMetadata } from "@/lib/seo";
import StartupDirectoriesClient from "./StartupDirectoriesClient";

export const metadata: Metadata = generateMetadata({
	title: "100+ Startup Directories to Submit Your SaaS | SopKit",
	description: "A prioritized list of 100+ startup directories, review sites and communities where you can submit your software. Filter by priority, cost and tag.",
	path: "/startup-directories",
});

export default function StartupDirectoriesPage() {
	return <StartupDirectoriesClient />;
}

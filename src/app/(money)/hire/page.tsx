import { SITE_URL } from "@/constants/config";
import { permanentRedirect } from "next/navigation";


export const metadata = {
	title: "Hire Online Free | SopKit",
	description: "Free online Hire tool. Fast, secure, and privacy-focused browser utility. No signup, no uploads, privacy-focused browser-based tool.",
	alternates: {
		canonical: `${SITE_URL}/hire`,
	},
	openGraph: {
		title: "Hire Online Free - No Signup | SopKit",
		description: "Free online Hire tool. Fast, secure, and privacy-focused browser utility. No signup, no uploads, privacy-focused browser-based tool.",
		url: `${SITE_URL}/hire`,
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Hire Online Free - Fast & Secure",
		description: "Free online Hire tool. Fast, secure, and privacy-focused browser utility. No signup, no uploads, privacy-focused browser-based tool.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default function HireRedirect() {
	permanentRedirect("/services");
}

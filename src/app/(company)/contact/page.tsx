import { SITE_URL } from "@/constants/config";
import { pageHref } from "@/seo/canonical";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { ArrowUpRight, Heart } from "lucide-react";
import { SITE_CONFIG, SUPPORT_LINKS } from "@/constants/config";

export const metadata = {
	title: "Contact SopKit — Support & Feedback",
	description: "Contact the SopKit maintainer by email or GitHub to report a broken tool, correct a guide, ask a privacy question or suggest a new tool.",
	keywords: "contact SopKit, support, feedback, help, contact, request tool, SopKit support, report bug",
	alternates: {
		canonical: `${SITE_URL}/contact`,
	},
	openGraph: {
		title: "Contact SopKit — Support & Feedback",
		description: "Contact the SopKit maintainer by email or GitHub to report a broken tool, correct a guide, ask a privacy question or suggest a new tool.",
		url: `${SITE_URL}/contact`,
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Contact SopKit — Support & Feedback",
		description: "Contact the SopKit maintainer by email or GitHub to report a broken tool, correct a guide, ask a privacy question or suggest a new tool.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default async function ToolPage() {
	const tool = {
		id: "contact",
		name: "Contact Us",
		description: "Have a question, feedback, or a tool request? Reach out to us directly.",
		route: "/contact",
		category: "company",
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "ContactPage",
						name: "Contact SopKit",
						description: tool.description,
						url: `${SITE_URL}/contact`,
						mainEntity: {
							"@type": "ContactPoint",
							email: SITE_CONFIG.contactEmail,
							contactType: "customer support",
							availableLanguage: ["English"]
						}
					}),
				}}
			/>

			<ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
				<div className="max-w-3xl mx-auto space-y-12 py-12">
					<div className="text-center space-y-4">
						<h2 className="text-4xl font-bold">How can we help?</h2>
						<p className="text-xl text-muted-foreground">Choose the best way to get in touch with our team.</p>
					</div>
					<div className="grid md:grid-cols-2 gap-8">
						<div className="p-8 rounded-2xl bg-card border border-border shadow-xl space-y-4">
							<h2 className="text-2xl font-bold">Email Support</h2>
							<p className="text-muted-foreground">
								Ideal for tool requests, feedback, or general inquiries.
							</p>
							<p className="text-sm font-semibold">Read by the maintainer; most emails get a reply within a few working days.</p>
							<a 
								href={`mailto:${SITE_CONFIG.contactEmail}`} 
								className="inline-block text-xl font-bold text-primary hover:underline underline-offset-8 transition-all pt-4"
							>
								{SITE_CONFIG.contactEmail}
							</a>
						</div>

						<div className="p-8 rounded-2xl bg-primary/5 border border-primary/10 shadow-xl space-y-4">
							<h2 className="text-2xl font-bold text-primary">Open Source</h2>
							<p className="text-muted-foreground">
								Ideal for bug reports and code contributions.
							</p>
							<p className="text-sm font-semibold text-primary/80">Public, so others can follow and add detail</p>
							<div className="flex flex-col gap-3 pt-4">
								<a 
									href={`${SITE_CONFIG.githubRepoUrl}/issues/new/choose`} 
									target="_blank" 
									rel="noreferrer"
									className="flex items-center gap-2 font-bold hover:text-primary transition-colors"
								>
									Report an Issue on GitHub <ArrowUpRight className="h-4 w-4" />
								</a>
								<a 
									href={SITE_CONFIG.githubRepoUrl} 
									target="_blank" 
									rel="noopener noreferrer"
									className="flex items-center gap-2 font-bold hover:text-primary transition-colors"
								>
									GitHub Repository <ArrowUpRight className="h-4 w-4" />
								</a>
							</div>
						</div>
					</div>

					<section className="p-6 rounded-2xl bg-card border border-border space-y-3">
						<div className="flex items-center gap-2">
							<Heart className="h-5 w-5 text-rose-500" />
							<h2 className="text-xl font-bold">Support SopKit</h2>
						</div>
						<p className="text-sm text-muted-foreground">
							SopKit is free to use without paywalls or signups. If these browser tools save you time, you can support ongoing development directly:
						</p>
						<div className="flex flex-wrap gap-3 pt-1">
							<a
								href={SUPPORT_LINKS.razorpay}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-sm transition-colors"
							>
								Razorpay <ArrowUpRight className="h-4 w-4" />
							</a>
							<a
								href={SUPPORT_LINKS.paypal}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-sm transition-colors"
							>
								PayPal <ArrowUpRight className="h-4 w-4" />
							</a>
						</div>
					</section>

					<section className="space-y-4">
						<h2 className="text-2xl font-bold">What to send where</h2>
						<ul className="list-disc ml-5 space-y-2 text-sm leading-relaxed text-muted-foreground">
							<li><strong className="text-foreground">A tool gives a wrong result or breaks:</strong> open a GitHub issue with the page URL, your browser and device, the exact input (or a sample file with nothing private in it) and what you expected. A calculator report is easiest to fix when it includes the numbers you typed and the answer you believe is right.</li>
							<li><strong className="text-foreground">A guide or tool note is inaccurate or out of date:</strong> email or open an issue quoting the sentence and, where possible, the official source (for example the current exam notification or tax rule). See the <a href={pageHref("/editorial-policy")} className="text-primary underline">Editorial Policy</a> for how corrections are handled.</li>
							<li><strong className="text-foreground">Privacy questions and data requests:</strong> email {SITE_CONFIG.contactEmail} with the subject &quot;Privacy&quot;. The <a href={pageHref("/privacy")} className="text-primary underline">Privacy Policy</a> lists every analytics and advertising service the site uses.</li>
							<li><strong className="text-foreground">Copyright complaints:</strong> follow the steps on the <a href={pageHref("/dmca")} className="text-primary underline">DMCA page</a>.</li>
							<li><strong className="text-foreground">Tool requests, partnerships and sponsorships:</strong> email with a short description. Sponsored placements, if any are ever accepted, are labelled as such and never change how a tool works.</li>
						</ul>
						<p className="text-sm leading-relaxed text-muted-foreground">
							SopKit is run by an individual maintainer, not a company with an office, so there is no postal address or phone line. Please do not send passwords, ID documents or other private files by email; a description or a redacted screenshot is enough.
						</p>
					</section>
				</div>
			</ToolLayout>
		</>
	);
}

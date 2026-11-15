import { SITE_URL } from "@/constants/config";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { Card, CardContent } from "@/components/ui/card";
import { FileText } from "lucide-react";
import { SITE_CONFIG } from "@/constants/config";

export const metadata = {
	title: "Terms of Use — Fair & Simple Rules | SopKit",
	description: "Simple terms for using SopKit's free tools: what's allowed, your responsibility for content you process, and liability. Plain English.",
	keywords: "terms of use, SopKit terms, terms of service, free online tools terms, terms, free terms, terms online, SopKit, free online tools, browser tools, no signup tools, privacy tools",
	alternates: {
		canonical: `${SITE_CONFIG.siteUrl}/terms`,
	},
	openGraph: {
		title: "Terms of Use — Fair & Simple Rules | SopKit",
		description: "Simple terms for using SopKit's free tools: what's allowed, your responsibility for content you process, and liability. Plain English.",
		url: `${SITE_CONFIG.siteUrl}/terms`,
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Terms of Use — Fair & Simple Rules | SopKit",
		description: "Simple terms for using SopKit's free tools: what's allowed, your responsibility for content you process, and liability. Plain English.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default async function TermsPage() {
	const tool = {
		id: "terms",
		name: "Terms of Use",
		description: "Simple terms for using SopKit's free tools: what's allowed, your responsibility for content you process, and liability. Plain English.",
		route: "/terms",
		category: "company",
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "WebPage",
						name: "Terms of Use",
						description: tool.description,
						url: `${SITE_URL}/terms`,
						publisher: { "@type": "Organization", name: "SopKit" },
					}),
				}}
			/>
			<ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
				<div className="space-y-6">
					<Card>
						<CardContent className="pt-6 space-y-6">
							<div className="flex items-center gap-3 mb-6">
								<FileText className="h-8 w-8 text-primary" />
							</div>

							<p className="text-sm text-muted-foreground">Last updated: {SITE_CONFIG.lastUpdatedDate}</p>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">1. Acceptance of Terms</h2>
								<p className="text-sm leading-relaxed">
									By accessing and using {SITE_CONFIG.domain} (&quot;the Service&quot;), you accept and agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use the Service.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">2. Description of Service</h2>
								<p className="text-sm leading-relaxed">
									SopKit provides free, browser-based utility tools for file conversion, image processing, text manipulation, developer utilities, calculators, and more. Most processing happens in your browser. Some tools send the data you enter to a third-party service (for example, AI generators or API testers) and say so on their page.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">3. Use of the Service and Lawful Use</h2>
								<p className="text-sm leading-relaxed">You agree to use the Service only for lawful purposes. You must adhere to the following rules:</p>
								<ul className="list-disc list-inside text-sm space-y-1 ml-4">
									<li><strong>Content You Process:</strong> You are responsible for the files, text, and URLs you process with the Service. Only process content you own or have the right to use, and do not use the Service to infringe copyright or other intellectual property rights.</li>
									<li><strong>API & Network Tools:</strong> Do not use API testers to distribute malicious payloads, launch denial-of-service attacks, or scan networks you do not own. Do not paste production root credentials into testing interfaces.</li>
									<li><strong>AI & Generated Content:</strong> Do not use our generators to produce harmful, defamatory, or explicit content.</li>
									<li>Do not attempt to gain unauthorized access to any part of the Service or abuse the Service with automated scripts.</li>
								</ul>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">4. Service Limitations</h2>
								<p className="text-sm leading-relaxed">
									While we strive to provide the best possible experience, the Service is provided with the following practical limitations:
								</p>
								<ul className="list-disc list-inside text-sm space-y-1 ml-4">
									<li><strong>File Size:</strong> Supported file processing is generally limited to {SITE_CONFIG.supportedFileLimits}. Files larger than {SITE_CONFIG.maxFileSize} may cause browser instability.</li>
									<li><strong>Availability:</strong> We do not guarantee 100% uptime. Services may be rate-limited or temporarily disabled for maintenance without prior notice.</li>
								</ul>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">5. Intellectual Property</h2>
								<p className="text-sm leading-relaxed">
									The Service, including its design, code, and content, is owned by SopKit and protected by applicable intellectual property laws. Our source code is available under the license specified in our <a href={SITE_CONFIG.githubRepoUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">GitHub repository</a>.
								</p>
								<p className="text-sm leading-relaxed">
									You retain all rights to files and content you process using our tools. We do not claim any ownership over your data.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">6. Disclaimer of Warranties</h2>
								<p className="text-sm leading-relaxed">
									The Service is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, either express or implied.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">7. Calculators, Generated Documents and Form Specifications</h2>
								<ul className="list-disc list-inside text-sm space-y-1 ml-4">
									<li><strong>Not professional advice:</strong> Tax, GST, loan, investment, salary and health calculators show the result of the formula described on each page. They are estimates for planning and learning, not financial, tax, legal or medical advice. Check binding figures with your lender, a tax professional, the official notification or a doctor.</li>
									<li><strong>Templates:</strong> Generated letters, invoices, receipts and policies are starting drafts. You are responsible for reviewing them and for any use you make of them. Do not use any tool to create documents that misrepresent who you are or what happened.</li>
									<li><strong>Upload specifications:</strong> Exam and government-portal presets reflect the published specifications we found when the preset was written. Notices change; always confirm against the current official notification before submitting.</li>
								</ul>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">8. Third-Party Services and Advertising</h2>
								<p className="text-sm leading-relaxed">
									Some tools call third-party services, and the site may show ads served by Google AdSense. Those services have their own terms and privacy policies, described in our <a href="/privacy/" className="text-primary underline">Privacy Policy</a>. Links to other websites are provided for convenience; we do not control their content.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">9. Limitation of Liability</h2>
								<p className="text-sm leading-relaxed">
									In no event shall SopKit be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service. For browser-based tools we have no access to your files and cannot be responsible for data loss, corruption, or the consequences of how you use the output.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">10. Modifications to Terms</h2>
								<p className="text-sm leading-relaxed">
									We reserve the right to modify these Terms of Use at any time. Changes will be effective immediately upon posting on this page. Your continued use of the Service after modifications constitutes acceptance of the updated terms.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">11. Contact</h2>
								<p className="text-sm leading-relaxed">
									For questions about these Terms of Use, contact us at: <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-primary underline">{SITE_CONFIG.contactEmail}</a>
								</p>
							</section>
						</CardContent>
					</Card>
				</div>
			</ToolLayout>
		</>
	);
}

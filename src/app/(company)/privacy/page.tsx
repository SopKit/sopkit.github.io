import { SITE_URL } from "@/constants/config";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { SITE_CONFIG } from "@/constants/config";

export const metadata = {
	title: "Privacy Policy — Transparent Data Practices | SopKit",
	description: "How SopKit handles data: local browser processing, the few tools that call outside services, GA4, Clarity, AdSense cookies and your consent choices.",
	keywords: "privacy policy, SopKit privacy, data protection, browser tools privacy, local processing, client-side tools",
	alternates: {
		canonical: `${SITE_CONFIG.siteUrl}/privacy`,
	},
	openGraph: {
		title: "Privacy Policy — Transparent Data Practices | SopKit",
		description: "How SopKit handles data: local browser processing, the few tools that call outside services, GA4, Clarity, AdSense cookies and your consent choices.",
		url: `${SITE_CONFIG.siteUrl}/privacy`,
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Privacy Policy — Transparent Data Practices | SopKit",
		description: "How SopKit handles data: local browser processing, the few tools that call outside services, GA4, Clarity, AdSense cookies and your consent choices.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default async function PrivacyPage() {
	const tool = {
		id: "privacy",
		name: "Privacy Policy",
		description: "Read the SopKit Privacy Policy. We explain what data we collect, how local and external tools operate, and your privacy choices.",
		route: "/privacy",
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
						name: "Privacy Policy",
						description: tool.description,
						url: `${SITE_URL}/privacy`,
						publisher: { "@type": "Organization", name: "SopKit" },
					}),
				}}
			/>
			<ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
				<div className="space-y-6">
					<Card>
						<CardContent className="pt-6 space-y-6">
							<div className="flex items-center gap-3 mb-6">
								<Shield className="h-8 w-8 text-primary" />
								<div>
									<p className="text-2xl font-bold">Privacy Policy</p>
									<p className="text-xs text-muted-foreground">Last updated: {SITE_CONFIG.lastUpdatedDate}</p>
								</div>
							</div>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">1. Overview & Commitment to Transparency</h2>
								<p className="text-sm leading-relaxed">
									SopKit (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) operates <a href={SITE_CONFIG.siteUrl} className="text-primary underline">{SITE_CONFIG.domain}</a>. We believe in providing free, fast web utilities while being completely transparent about how data is processed, which tools run locally in your browser, which tools communicate with external services, and what telemetry is collected.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">2. Processing Models: Local vs. External Services</h2>
								<p className="text-sm leading-relaxed">
									Different tools on SopKit utilize different technical execution architectures:
								</p>
								<div className="overflow-x-auto my-4">
									<table className="w-full text-sm border-collapse border border-border">
										<thead>
											<tr className="bg-muted/50">
												<th className="border border-border p-2.5 text-left font-semibold">Tool Architecture</th>
												<th className="border border-border p-2.5 text-left font-semibold">How It Works</th>
												<th className="border border-border p-2.5 text-left font-semibold">Data Flow & Retention</th>
											</tr>
										</thead>
										<tbody>
											<tr>
												<td className="border border-border p-2.5 font-medium">
													Local Browser Sandbox<br />
													<span className="text-xs text-muted-foreground">(PDF merger, image compressors, code formatters, hash generators)</span>
												</td>
												<td className="border border-border p-2.5">
													Executed entirely on your local device via JavaScript, HTML5 Canvas, and WebAssembly.
												</td>
												<td className="border border-border p-2.5">
													<strong>No server upload:</strong> These tools do not send your files, images, or text inputs to SopKit servers.
												</td>
											</tr>
											<tr>
												<td className="border border-border p-2.5 font-medium">
													External AI / API Tools<br />
													<span className="text-xs text-muted-foreground">(e.g., AI Image Generator)</span>
												</td>
												<td className="border border-border p-2.5">
													Text prompts and dimensions are submitted to external AI synthesis providers (such as Pollinations.ai).
												</td>
												<td className="border border-border p-2.5">
													<strong>External Processing:</strong> Prompts are sent over HTTPS to the specified provider. Do not submit personal, private, or sensitive data in generation prompts.
												</td>
											</tr>
											<tr>
												<td className="border border-border p-2.5 font-medium">
													Third-Party Public Data<br />
													<span className="text-xs text-muted-foreground">(e.g., YouTube thumbnail and link preview tools)</span>
												</td>
												<td className="border border-border p-2.5">
													A few tools fetch publicly available data from a third-party service directly from your browser (for example, YouTube thumbnails from img.youtube.com).
												</td>
												<td className="border border-border p-2.5">
													<strong>Direct fetch:</strong> The URL or ID you enter is sent to that third-party service, subject to its own privacy policy. SopKit has no server in that path and does not receive it.
												</td>
											</tr>
										</tbody>
									</table>
								</div>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">3. Analytics & Telemetry</h2>
								<p className="text-sm leading-relaxed">
									To find broken tools, measure page speed and learn which utilities people actually use, SopKit uses the services below. None of them receives the contents of files you open in a local tool.
								</p>
								<ul className="list-disc list-inside text-sm space-y-1.5 ml-4">
									<li><strong>Google Analytics 4 (GA4):</strong> The Google tag library is downloaded on every page with Google Consent Mode v2 set to &quot;denied&quot; for analytics and advertising storage. SopKit sends page-view and tool events (for example &quot;tool used&quot;, without your input) only after you grant analytics consent; at that point Google may set the <code>_ga</code> and <code>_ga_*</code> cookies. URLs are reported without query strings.</li>
									<li><strong>Microsoft Clarity:</strong> Loaded only after analytics consent. Clarity records anonymised interaction data (clicks, scrolling, session replays with text inputs masked by default) for usability diagnostics and may set the <code>_clck</code> and <code>_clsk</code> cookies. See Microsoft&apos;s privacy statement for how Clarity data is processed.</li>
									<li><strong>OneDollarStats:</strong> Loaded only after analytics consent, for aggregate visitor counts.</li>
									<li><strong>VisitorBadge:</strong> Loaded only after analytics consent. Pages then display SVG visitor-count badges from <code>visitorbadge.io</code> for aggregate site and per-page hit counts. Requesting the badge image sends the page path and your IP address to <code>visitorbadge.io</code>; no analytics cookies are set.</li>
									<li><strong>Stack Auth SDK:</strong> The optional sign-in feature loads the Stack Auth client library in your browser after the page renders. It may contact Stack Auth servers to check for an existing session. No account is required to use the tools.</li>
									<li><strong>Hosting logs:</strong> The site is served as static files. The hosting and CDN providers in front of it (GitHub Pages and, for some routes, Cloudflare) process standard request data such as IP address, user agent and requested URL to deliver and secure the site, under their own privacy policies. SopKit does not run an application server that stores these logs.</li>
								</ul>
								<p className="text-sm leading-relaxed">
									<strong>How consent works:</strong> The consent banner, and the Privacy choices control in the footer, store your decision in your browser&apos;s localStorage (<code>sopkit_consent</code>, <code>sopkit_consent_analytics</code>, <code>sopkit_consent_ads</code>, <code>sopkit_consent_version</code>). Analytics and advertising scripts listed here stay unloaded until you accept the matching category. You can change or withdraw consent at any time; scripts stop loading from your next page view, and you can delete cookies already set through your browser settings.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">4. Advertising (Google AdSense) & Cookies</h2>
								<p className="text-sm leading-relaxed">
									SopKit may show advertisements served by Google AdSense to pay for hosting and maintenance. Ads are labelled, are never placed inside a tool&apos;s working area, and the AdSense script is only requested after you allow advertising in the consent controls.
								</p>
								<ul className="list-disc list-inside text-sm space-y-1.5 ml-4">
									<li><strong>Third-party cookies:</strong> Google, as a third-party vendor, uses cookies (for example <code>__gads</code>, <code>__gpi</code> and the DoubleClick <code>IDE</code> cookie) or similar identifiers to serve ads based on your prior visits to this and other websites, to limit how often you see an ad, and to measure ad performance.</li>
									<li><strong>Personalised ads:</strong> Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to SopKit and/or other sites on the Internet. You can opt out of personalised advertising in <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google&apos;s My Ad Center</a>, and opt out of some third-party vendors&apos; use of cookies at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-primary underline">aboutads.info</a>.</li>
									<li><strong>How Google uses data:</strong> See <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-primary underline">How Google uses information from sites or apps that use its services</a>.</li>
									<li><strong>Regional consent:</strong> Visitors in the European Economic Area, the United Kingdom and Switzerland are asked for consent before advertising cookies are used, and non-personalised ads may be served if consent is refused.</li>
									<li><strong>Ad exclusions:</strong> Ads are switched off, and the page is kept out of search indexes, on credential-handling tools such as API key testers and token decoders.</li>
								</ul>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">5. What We Never Do</h2>
								<ul className="list-disc list-inside text-sm space-y-1 ml-4">
									<li>We never sell, rent, or trade your document or file contents to data brokers.</li>
									<li>We never train machine learning models on your local sandboxed files or documents.</li>
									<li>We never require account registration, passwords, or credit card information to access core utilities.</li>
								</ul>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">6. User Choices & Data Rights</h2>
								<p className="text-sm leading-relaxed">
									You can control what is stored and processed:
								</p>
								<ul className="list-disc list-inside text-sm space-y-1 ml-4">
									<li><strong>Local Storage:</strong> Recent generation history, favourites and some tool settings are stored only in your browser&apos;s localStorage and can be deleted through tool settings or by clearing site data.</li>
									<li><strong>Consent controls:</strong> Use the Privacy choices control in the footer to enable, disable, or customize optional analytics and advertising.</li>
									<li><strong>Your rights:</strong> Depending on where you live (for example under the GDPR, UK GDPR, India&apos;s Digital Personal Data Protection Act 2023 or US state privacy laws) you may have the right to access, correct or delete personal data and to object to processing. Because SopKit does not keep accounts or server-side profiles for anonymous visitors, most such data sits with the analytics and advertising providers named above; email us and we will help with any request we can act on, and point you to the provider for the rest.</li>
									<li><strong>Retention:</strong> Emails you send us are kept only as long as needed to answer them. Analytics data is retained according to the provider&apos;s settings (GA4 is configured for its standard event-data retention period).</li>
								</ul>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">7. Children</h2>
								<p className="text-sm leading-relaxed">
									SopKit is a general-audience utility site and is not directed at children under 13. We do not knowingly collect personal information from children.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">8. Changes to This Policy</h2>
								<p className="text-sm leading-relaxed">
									When a tool, analytics service or ad provider changes, this page is updated and the &quot;Last updated&quot; date above changes with it. The full history of this page is public in the project&apos;s GitHub repository.
								</p>
							</section>

							<section className="space-y-3">
								<h2 className="text-lg font-semibold">9. Contact & Inquiries</h2>
								<p className="text-sm leading-relaxed">
									If you have any questions or feedback regarding our privacy practices, please contact us at:
								</p>
								<ul className="text-sm space-y-1 ml-4">
									<li>Email: <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-primary underline">{SITE_CONFIG.contactEmail}</a></li>
									<li>GitHub: <a href={SITE_CONFIG.githubRepoUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">{SITE_CONFIG.githubRepoUrl}</a></li>
								</ul>
							</section>
						</CardContent>
					</Card>
				</div>
			</ToolLayout>
		</>
	);
}

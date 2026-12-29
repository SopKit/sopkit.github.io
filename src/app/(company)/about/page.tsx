import type { ReactNode } from "react";
import { CampusLoopSponsorCard } from "@/components/shared/CampusLoopSponsorCard";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { SITE_CONFIG, SITE_URL } from "@/constants/config";
import { pageHref } from "@/seo/canonical";
import { constructPageMetadata } from "@/seo/metadata";

const DESCRIPTION = `Who runs SopKit, how it is paid for, what its ${SITE_CONFIG.toolCountString} free tools do with your files, and how to check that yourself.`;

export const metadata = constructPageMetadata({
	title: "About SopKit: Who Runs It and How It Works",
	description: DESCRIPTION,
	pathname: "/about",
});

function InSite({ to, children }: { to: string; children: ReactNode }) {
	return <a href={pageHref(to)} className="text-primary underline underline-offset-2">{children}</a>;
}

function Outside({ to, children }: { to: string; children: ReactNode }) {
	return <a href={to} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{children}</a>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="space-y-3 leading-7 text-muted-foreground [&_p]:text-base [&_p]:leading-7 [&_p]:text-muted-foreground">
			<h2 className="text-xl font-bold text-foreground">{title}</h2>
			{children}
		</section>
	);
}

export default function AboutPage() {
	const tool = {
		id: "about",
		name: "About SopKit",
		description: `SopKit is a free site with ${SITE_CONFIG.toolCountString} small tools for PDFs, pictures, sound, text, code and everyday sums. One person runs it, no tool needs an account, and most of the work happens inside your browser.`,
		route: "/about",
		category: "company",
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "Organization",
						name: "SopKit",
						url: SITE_URL,
						description: tool.description,
						sameAs: [SITE_CONFIG.githubRepoUrl],
						foundingDate: "2024-02",
						founder: { "@type": "Person", name: "Shaswat Raj", url: "https://github.com/SH20RAJ" },
						email: SITE_CONFIG.contactEmail,
					}),
				}}
			/>
			<ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
				<article className="mx-auto max-w-3xl space-y-10 py-6">
					<Section title="Who runs it">
						<p>
							SopKit is made and maintained by Shaswat Raj (<Outside to="https://github.com/SH20RAJ">SH20RAJ on GitHub</Outside>).
							It is not a company: there is no office and no support team. The project began in February 2024. A few
							other people have added code, and every change since the first day can be read in
							the <Outside to={SITE_CONFIG.githubRepoUrl}>public repository</Outside>.
						</p>
					</Section>

					<Section title="What happens to your files">
						<p>There are three kinds of tools. The label under the title of each tool page says which kind it is.</p>
						<ul className="ml-5 list-disc space-y-2">
							<li><strong className="text-foreground">On your device.</strong> Most tools, such as <InSite to="/pdf-merger">joining PDFs</InSite> or <InSite to="/image-compressor">shrinking a photo</InSite>, do all the work in the browser. The file is not uploaded, and we could not read it if we wanted to.</li>
							<li><strong className="text-foreground">On your device, after a download.</strong> A few tools first fetch a model or a list from another company. <InSite to="/speech-to-text">Speech to Text</InSite> gets its model from Hugging Face, and your recording still stays with you.</li>
							<li><strong className="text-foreground">With an outside service.</strong> Some jobs cannot be done in a browser. The <InSite to="/ai-image-generator">AI image generator</InSite> sends your description to Pollinations, and the <InSite to="/api-key-tester">API key testers</InSite> send your key to the provider that issued it. A few site checkers, such as the <InSite to="/meta-tag-checker">meta tag checker</InSite>, send the web address you type to a small server of our own, because a browser may not open other sites. These pages name the service before you press the button.</li>
						</ul>
						<p>
							You do not have to believe this. Open the page, press F12, choose the Network tab and use the tool: every
							request it makes is listed there. The site itself counts page views, which
							the <InSite to="/privacy">Privacy Policy</InSite> explains together with your choices.
						</p>
					</Section>

					<Section title="Who pays for it">
						<p>
							The maintainer does. All tools are free, and there is no paid version that does more. The site may show Google
							ads to cover its costs, but not on the pages for passwords, tokens and API keys. Nobody can pay to change a
							result or a text.
						</p>
						<p>
							The CampusLoop card on this site advertises another project of the same person, a community app for college
							students. It is not an outside sponsor.
						</p>
						<CampusLoopSponsorCard variant="banner" />
					</Section>

					<Section title="How far you can rely on a result">
						<p>
							The page <InSite to="/how-we-test-tools">How We Test Tools</InSite> describes the checks, and
							the <InSite to="/editorial-policy">Editorial Policy</InSite> says how texts are written, where AI tools help
							with drafts, and how mistakes are corrected. Tools that fail are repaired, merged or removed: more than 200
							old addresses now lead to a page that does the job.
						</p>
						<p>
							Mistakes still get through. Calculators for tax, loans and health give estimates, not advice, and exam rules
							change every year. Before money or an application depends on a number, compare it with the official source.
							If a tool is wrong, <InSite to="/contact">tell us what you typed</InSite>.
						</p>
					</Section>

					<Section title="Using the code or a tool on your own site">
						<p>
							The source code is public, so you can read what a tool does. The licence allows personal, non-commercial use:
							you may run and change your own copy, but not sell it or put it on a site that earns money. The full terms are
							in the <Outside to={`${SITE_CONFIG.githubRepoUrl}/blob/main/LICENSE`}>licence file</Outside>, and the parts
							made by others are listed in the <a href="/THIRD_PARTY_NOTICES.md" className="text-primary underline underline-offset-2">third-party notices</a>.
						</p>
						<p>
							To show a single tool on your site, copy the embed code on its page. For anything
							else, <InSite to="/contact">ask</InSite>.
						</p>
					</Section>
				</article>
			</ToolLayout>
		</>
	);
}

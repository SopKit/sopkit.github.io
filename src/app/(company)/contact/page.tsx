import type { ReactNode } from "react";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { SITE_CONFIG, SITE_URL } from "@/constants/config";
import { buildCanonicalUrl, pageHref } from "@/seo/canonical";
import { constructPageMetadata } from "@/seo/metadata";

export const metadata = constructPageMetadata({
	title: "Contact SopKit: Report a Problem or Ask",
	description: "Write to the person who runs SopKit by email or on GitHub. What to include when a tool gives a wrong result, and what not to send.",
	pathname: "/contact",
});

const EMAIL = SITE_CONFIG.contactEmail;
const ISSUES = `${SITE_CONFIG.githubRepoUrl}/issues`;

const REASONS: { title: string; body: ReactNode }[] = [
	{
		title: "A tool is wrong or does not work",
		body: "Send the address of the page, what you typed or did, what came out and what you expected. Name your browser and device. For a calculator, the exact numbers are enough. For a file, describe it or make a small sample without private content.",
	},
	{
		title: "A text is wrong or out of date",
		body: (
			<>
				Quote the sentence and, if you have it, link the official source, such as this year&apos;s exam notice or the tax
				rule. The <a href={pageHref("/editorial-policy")} className="text-primary underline underline-offset-2">Editorial Policy</a> says how corrections are made.
			</>
		),
	},
	{
		title: "You miss a tool",
		body: "Say what you want to do and with which kind of file, not only the name of a tool. Jobs that a browser can do on its own have the best chance.",
	},
	{
		title: "Privacy",
		body: (
			<>
				Write by email with the subject “Privacy”. The <a href={pageHref("/privacy")} className="text-primary underline underline-offset-2">Privacy Policy</a> lists
				what the site measures and which outside services it uses.
			</>
		),
	},
	{
		title: "Copyright",
		body: <>Follow the steps on the <a href={pageHref("/dmca")} className="text-primary underline underline-offset-2">DMCA page</a>.</>,
	},
];

export default function ContactPage() {
	const tool = {
		id: "contact",
		name: "Contact SopKit",
		description: "SopKit is run by one person, Shaswat Raj, who reads the messages himself.",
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
						name: tool.name,
						description: tool.description,
						url: buildCanonicalUrl("/contact"),
						mainEntity: {
							"@type": "Organization",
							name: "SopKit",
							url: SITE_URL,
							email: EMAIL,
						},
					}),
				}}
			/>

			<ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
				<div className="mx-auto max-w-3xl space-y-10 py-6">
					<div className="grid gap-4 md:grid-cols-2">
						<section className="space-y-3 rounded-2xl border border-border bg-card p-6 [&_p]:text-base [&_p]:leading-7 [&_p]:text-muted-foreground">
							<h2 className="text-xl font-bold">Email</h2>
							<p className="leading-7 text-muted-foreground">For anything private, and for everybody without a GitHub account.</p>
							<a href={`mailto:${EMAIL}?subject=SopKit`} className="inline-block font-semibold break-all text-primary underline underline-offset-4">{EMAIL}</a>
						</section>
						<section className="space-y-3 rounded-2xl border border-border bg-card p-6 [&_p]:text-base [&_p]:leading-7 [&_p]:text-muted-foreground">
							<h2 className="text-xl font-bold">GitHub</h2>
							<p className="leading-7 text-muted-foreground">For problems and ideas that others may read and add to. You need a free GitHub account to write there.</p>
							<p className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">
								<a href={`${ISSUES}/new/choose`} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Report a problem</a>
								<a href={ISSUES} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Read known problems</a>
							</p>
						</section>
					</div>

					<section className="space-y-4">
						<h2 className="text-xl font-bold">What to write</h2>
						<dl className="space-y-4">
							{REASONS.map(({ title, body }) => (
								<div key={title}>
									<dt className="font-semibold">{title}</dt>
									<dd className="mt-1 leading-7 text-muted-foreground">{body}</dd>
								</div>
							))}
						</dl>
					</section>

					<section className="space-y-3 leading-7 text-muted-foreground [&_p]:text-base [&_p]:leading-7 [&_p]:text-muted-foreground">
						<h2 className="text-xl font-bold text-foreground">Before you send it</h2>
						<ul className="ml-5 list-disc space-y-2">
							<li>Do not send passwords, API keys, identity cards or bank papers. A description, or a screenshot with the private parts covered, is enough.</li>
							<li>We cannot recover a file or a text you lost in a tool. The tools do not send your files to us, so there is no copy.</li>
							<li>We cannot fix an application you already sent to an exam or government office. Only that office can.</li>
							<li>There is no phone line and no postal address, because SopKit is one person and not a company. An answer can take some days.</li>
						</ul>
						<p>More about the person and the project is on the <a href={pageHref("/about")} className="text-primary underline underline-offset-2">About page</a>.</p>
					</section>
				</div>
			</ToolLayout>
		</>
	);
}

import Link from "next/link";
import { SITE_CONFIG, SITE_URL } from "@/constants/config";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { pageHref } from "@/seo/canonical";

export const metadata = {
	title: "How We Test Tools — SopKit Methodology",
	description: "The checks a SopKit tool passes before its page is published: code review, worked examples, file-format edge cases, privacy checks and automated tests.",
	alternates: { canonical: `${SITE_URL}/how-we-test-tools/` },
	robots: { index: true, follow: true },
};

const CHECKS: { title: string; body: string }[] = [
	{
		title: "1. Read the code before writing about it",
		body: "Every tool note starts from the component source, not from the tool's name. We record the method (for example a canvas re-encode, a pdf-lib page copy or a reducing-balance formula), the inputs and their units, the outputs, and anything the tool loads from the network. If the page title promises something the code does not do, the title is changed or the page is retired.",
	},
	{
		title: "2. Recalculate every worked example",
		body: "Numbers in examples are computed independently and compared with what the tool shows. A loan of ₹10,00,000 at 9% for 20 years must show an EMI of about ₹8,997 on the page and in the note; a CGPA of 8.8 at the 9.5 multiplier must give 83.6%. When the tool and the arithmetic disagree, the tool is treated as broken until fixed.",
	},
	{
		title: "3. Try the awkward inputs",
		body: "File tools are tried with the cases that usually fail: a scanned PDF with no text layer, a password-protected PDF, a PNG with transparency converted to JPEG, a 12-megapixel phone photo against a 20 KB limit, a file with a misleading extension. Calculators are tried with zero, negative and very large values and with dates across month ends and leap years. Limits found this way are written into the page instead of hidden.",
	},
	{
		title: "4. Check where the data goes",
		body: "With the browser's network panel open, we run the tool and look for requests that carry the user's input. A tool that only downloads a library from a CDN is described that way; a tool that sends input to an outside API says so on its page. A page that claims local processing while uploading data is a bug and is fixed or removed.",
	},
	{
		title: "5. Compare against an official source where one exists",
		body: "Exam photo and signature presets are compared with the published notification, tax slabs with the Finance Act and the income tax department's own calculator, and GST rates with the GST Council's notifications. Because these rules change, the page names the rule it uses and asks readers to confirm it before submitting a form.",
	},
	{
		title: "6. Run the automated checks",
		body: "Before a change is merged the repository runs a type check and a suite of architecture, SEO and security tests: every tool in the registry must have a working route, titles and descriptions must fit search-result limits, the sitemap may only list indexable pages, external links must be safe, embeds must be sandboxed, and remote fetches must block private network addresses. A uniqueness audit measures how much of each page's text is shared with other pages, and only pages that pass get their notes and FAQs published.",
	},
];

export default function HowWeTestToolsPage() {
	const tool = {
		id: "how-we-test-tools",
		name: "How We Test Tools",
		description: "The checks each SopKit tool goes through before its page is published, and what happens when a tool fails them.",
		route: "/how-we-test-tools",
		category: "company",
	};

	return (
		<ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
			<article className="mx-auto max-w-4xl space-y-10 py-6">
				<section className="rounded-2xl border border-border/50 bg-card/50 p-6 sm:p-8">
					<p className="text-xs font-semibold uppercase tracking-widest text-primary">Methodology</p>
					<h2 className="mt-2 text-2xl font-bold tracking-tight">A tool page has to be right before it is published</h2>
					<p className="mt-4 leading-7 text-muted-foreground">
						SopKit is a static site: most tools run entirely in your browser, so there is no server-side logging to
						catch a wrong answer after the fact. That makes the checks before publishing the main safeguard. These
						are the steps a tool and its page go through, in the order they happen.
					</p>
				</section>

				{CHECKS.map((check) => (
					<section key={check.title} className="space-y-3">
						<h2 className="text-xl font-bold">{check.title}</h2>
						<p className="leading-7 text-muted-foreground">{check.body}</p>
					</section>
				))}

				<section className="space-y-3">
					<h2 className="text-xl font-bold">What happens when a tool fails</h2>
					<ul className="ml-5 list-disc space-y-2 leading-7 text-muted-foreground">
						<li>If it can be fixed quickly, it is fixed and the page note is updated to match.</li>
						<li>If the page is a duplicate of another tool, it is merged and the old URL redirects to the stronger page.</li>
						<li>If the tool needs a server the site does not have, or does something different from what its title says, it is retired and redirected to the nearest working tool.</li>
						<li>If only the description was wrong, the description is corrected rather than the tool removed.</li>
					</ul>
					<p className="leading-7 text-muted-foreground">
						Over 2026 this process retired more than 170 tool URLs that were broken, duplicated or misleading. The
						record of each decision is kept in the public repository.
					</p>
				</section>

				<section className="space-y-3">
					<h2 className="text-xl font-bold">What we do not claim</h2>
					<p className="leading-7 text-muted-foreground">
						Testing reduces mistakes; it does not remove them. Browsers differ, official rules change and edge cases
						slip through. Calculators are estimates, not financial, tax or medical advice. If a result looks wrong,
						please tell us through the{" "}
						<Link href={pageHref("/contact")} className="text-primary underline underline-offset-2">Contact page</Link>{" "}
						with the input you used; reports with a reproducible input are usually fixed first. The{" "}
						<Link href={pageHref("/editorial-policy")} className="text-primary underline underline-offset-2">Editorial Policy</Link>{" "}
						explains how written content is produced and corrected.
					</p>
				</section>

				<footer className="border-t border-border/30 pt-6 text-xs text-muted-foreground">
					Maintained by {SITE_CONFIG.companyOrOwnerName}. Last updated {SITE_CONFIG.lastUpdatedDate}.
				</footer>
			</article>
		</ToolLayout>
	);
}

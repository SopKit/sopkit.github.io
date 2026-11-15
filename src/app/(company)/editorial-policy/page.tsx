import Link from "next/link";
import { SITE_CONFIG, SITE_URL } from "@/constants/config";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { pageHref } from "@/seo/canonical";

export const metadata = {
  title: "Editorial Policy — How SopKit Creates and Maintains Content",
  description: "How SopKit writes tool notes and guides from the tool's own code, checks facts, uses AI assistance, dates updates and corrects mistakes when readers report them.",
  alternates: { canonical: `${SITE_URL}/editorial-policy` },
  robots: { index: true, follow: true },
};

export default function EditorialPolicyPage() {
  const tool = {
    id: "editorial-policy",
    name: "Editorial Policy",
    description: "How SopKit creates, reviews, updates, and corrects tool documentation and technical guides.",
    route: "/editorial-policy",
    category: "company",
  };

  return (
    <ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
      <article className="mx-auto max-w-4xl space-y-10 py-6">
        <section className="rounded-2xl border border-border/50 bg-card/50 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Content standards</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight">How SopKit publishes useful information</h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            SopKit publishes browser tools, short notes that explain each tool, and practical guides. A page exists
            because it does a job for the reader: it explains what a tool does, how it works, what it needs and where
            its limits are. Pages are not created to target a search phrase that the tool cannot actually satisfy.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Who writes and reviews content</h2>
          <p className="leading-7 text-muted-foreground">
            The site is maintained by Shaswat Raj, with contributions through the public GitHub repository. Tool notes
            and guides are written from the tool&apos;s source code: the formula a calculator applies, the quality steps an
            image compressor tries, the libraries a PDF tool loads and the files it accepts. When the code and the draft
            disagree, the code wins and the draft is rewritten.
          </p>
          <p className="leading-7 text-muted-foreground">
            Some drafts are prepared with AI writing assistance. Nothing is published on that basis alone: every worked
            example is recalculated, every limit is checked against the component, and claims that cannot be verified
            from the code or an official source are removed. We do not publish AI-generated text in bulk, and we do not
            generate pages from keyword templates.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">What a tool page must include</h2>
          <ul className="ml-5 list-disc space-y-2 leading-7 text-muted-foreground">
            <li>What the tool really does, including the method (for example, re-encoding an image on a canvas, or rendering PDF pages to JPEG).</li>
            <li>Steps that match the labels on the page, and at least one worked example with real numbers.</li>
            <li>Limits: accepted formats, size caps, what is lost in conversion, and cases where another tool is a better fit.</li>
            <li>Where processing happens. If a tool downloads a library from a CDN or sends input to an outside service, the page says so.</li>
            <li>For tax, loan, health and exam tools: the rule or specification used, and a reminder to check the official source, because those rules change.</li>
          </ul>
          <p className="leading-7 text-muted-foreground">
            A tool without written notes of this standard shows only the tool and a one-line description. Explanatory
            text is published only after it passes an automated uniqueness check against every other page on the site,
            so the same boilerplate cannot appear on hundreds of URLs.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Retiring and merging pages</h2>
          <p className="leading-7 text-muted-foreground">
            Pages are removed when the tool behind them is broken beyond a quick fix, when two URLs show the same tool
            with only a different title, or when a guide is too thin to help. Removed URLs redirect to the page that
            does the job. The decisions, with the evidence behind them, are recorded in the repository so they can be
            reviewed and reversed if they turn out to be wrong.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Dates</h2>
          <p className="leading-7 text-muted-foreground">
            Guides show the date they were first published and the date of the last meaningful change, both taken from
            the repository history. Fixing a typo does not change the &quot;updated&quot; date; correcting a figure, a rule
            or a step does.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Independence, ads and affiliate links</h2>
          <p className="leading-7 text-muted-foreground">
            The site may carry Google AdSense ads. Advertisers have no say in what a tool does or what a page says.
            If an affiliate or sponsored link is ever added to a guide, it will be labelled next to the link, and a
            recommendation will not be included because it pays.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Privacy and tool disclosures</h2>
          <p className="leading-7 text-muted-foreground">
            SopKit distinguishes local browser processing from workflows that use network or external services. Tool pages
            should not promise that information stays local when the implementation requires an external request.
            Advertising and analytics are optional services controlled through the site&apos;s privacy choices. See the{" "}
            <Link href={pageHref("/privacy")} className="text-primary underline underline-offset-2">Privacy Policy</Link> for
            the detailed data-flow description and{" "}
            <Link href={pageHref("/how-we-test-tools")} className="text-primary underline underline-offset-2">How We Test Tools</Link>{" "}
            for the checks a tool goes through.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Corrections and feedback</h2>
          <p className="leading-7 text-muted-foreground">
            Readers can report incorrect, outdated, or misleading information through the
            <Link href={pageHref("/contact")} className="ml-1 text-primary underline underline-offset-2">Contact page</Link>
            or the project&apos;s GitHub repository. Include the page URL and the specific statement that needs review.
            Confirmed errors are fixed on the page itself, and the change is visible in the public commit history.
          </p>
        </section>

        <footer className="border-t border-border/30 pt-6 text-xs text-muted-foreground">
          Policy maintained by {SITE_CONFIG.companyOrOwnerName}. Last updated {SITE_CONFIG.lastUpdatedDate}.
        </footer>
      </article>
    </ToolLayout>
  );
}

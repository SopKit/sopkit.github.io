import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Free Developer Tools Online, Sorted by Problem",
	description: "Unreadable JSON, a rejected token, a cron line nobody remembers: free developer pages sorted by the problem you have, with what each one does not check.",
	pathname: "/tools-for-developers",
});

export default function Page() {
	return (
		<GuidePage
			slug="tools-for-developers"
			name="Free Developer Tools, Sorted by Problem"
			lead="Start from what went wrong or what you need. Every entry says what the page does and, where it matters, what it leaves to you."
			opening={[
				"These pages are for the single quick look: one payload, one token, one expression. For anything you do twice a day, a script or an editor plugin is better, and we say so where one exists.",
			]}
			sections={[
				{
					heading: "An API answer you cannot read",
					items: [
						"[JSON formatter](/json-formatter): indent it, fold it as a tree, or see it as a table.",
						"[JSON validator](/json-validator): the line and column where it stops being JSON.",
						"[JSON diff checker](/json-diff-checker): what differs between the answer of staging and that of production. Lists are compared by position, so one item inserted at the top marks everything below it. For items with an ID, enter the name of that field to avoid this.",
						"[JSON to TypeScript](/json-to-typescript): interfaces from a real answer. A field that is missing in your sample is missing in the types too, so use a complete one.",
						"More of these are on the page [Top 10 JSON tools](/top-10-json-tools-online).",
					],
				},
				{
					heading: "A login or token problem",
					items: [
						"[JWT decoder](/jwt-decoder): header, claims and expiry of a token. Decoding is not checking. It also checks the signature (HS, RS, PS, ES and EdDSA) when you enter the secret or the public key.",
						"[Base64](/base64-tool): encode and decode, with the URL-safe alphabet and missing padding handled. Base64 hides nothing, so never treat it as encryption.",
						"[URL encoder](/url-encoder-decoder): find the `&` or space that broke a redirect address.",
						"[Timestamp converter](/timestamp-converter): what `1798588800` means in your time zone.",
					],
				},
				{
					heading: "Code somebody else formatted",
					items: [
						"[Code formatter](/code-formatter): nine languages, among them HTML, CSS, JavaScript, TypeScript, SQL, XML and YAML.",
						"[SQL formatter](/sql-formatter): with the dialect set, because MySQL and PostgreSQL quote names differently.",
						"For a whole project, add Prettier to the repository instead. A formatter that runs on every commit ends the discussion.",
					],
				},
				{
					heading: "Something you never remember",
					items: [
						"[Crontab generator](/crontab-generator): the complete line. Then list the next runs with the [cron calculator](/cron-next-run-calculator), which also shows what happens when the clocks change.",
						"[Regex tester](/regex-tester): matches and groups while you type. It uses the JavaScript engine, so a pattern for Python or Go can behave differently.",
						"[Chmod calculator](/chmod-calculator): 755 as rwxr-xr-x and back.",
						"[HTTP status codes](/http-status): the difference between 401 and 403.",
						"[Gitignore generator](/gitignore-generator): sections for your stack, editor and secret files.",
					],
				},
				{
					heading: "Test data and documentation",
					items: [
						"[UUID generator](/uuid-generator): random version 4 identifiers, version 7 ones that sort by time, or version 5 from a name.",
						"[Lorem ipsum](/lorem-ipsum): filler text by paragraphs, words or an exact number of characters.",
						"[Markdown table generator](/markdown-table-generator): fill in cells like a spreadsheet and copy the table for a README.",
						"[Markdown to HTML](/markdown-to-html): for a system that takes only HTML.",
					],
				},
				{
					heading: "Rules for pasting into any website",
					paragraphs: [
						"The pages above work inside your browser and do not send what you paste. Do not take that for granted elsewhere, and keep one habit even here: a production token is a key. Use an expired one, or cancel it after you looked at it. Remove names and e-mail addresses from customer data first.",
					],
				},
			]}
			faqs={[
				{ question: "Why use a web page when there is a command for it?", answer: "On your own machine the command is often quicker. The page helps on a borrowed or locked-down computer, on a phone, or when you would first have to look up the flags." },
				{ question: "Do the pages work without a connection?", answer: "A page that is already open usually keeps working, because the code has been loaded. Some load a library on the first click, so try it once before you board the train." },
				{ question: "Is there an API or a command-line version?", answer: "No. If you want to automate a step, use jq for JSON, Prettier for code and openssl for hashes and keys." },
			]}
		/>
	);
}

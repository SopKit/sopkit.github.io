import Link from "@/components/shared/AppLink";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { constructPageMetadata } from "@/seo/metadata";

export const metadata = constructPageMetadata({
	title: "New Tools on SopKit, Newest First",
	description: "What was added, fixed and merged on SopKit in 2026: microphone and screen tests, HEIC and EPUB to PDF, savings calculators, transcription and more.",
	pathname: "/new-tools",
});

type Entry = {
	date: string;
	title: string;
	text: string[];
	/** Tools of this day as [route, what it does]. A tool that was merged or removed later is left out. */
	tools?: [route: string, note: string][];
};

const ENTRIES: Entry[] = [
	{
		date: "30 December 2026",
		title: "Longer speech, and 900 tools checked",
		text: [
			"Text to Speech now reads the whole script. Before, it stopped after about half a minute without saying so. It also saves MP3. Speech to Text takes recordings of up to an hour, and its larger models now write the language you choose instead of always English.",
			"We used about 900 tools like a visitor would and compared the results with values worked out separately. Corrections that change an answer include Kruti Dev conversion, CGPA to GPA, salary tax for 2026-27, GST invoices, PayPal fees, exam photo sizes, cron times when the clocks change, surcharge on income above ₹50 lakh, NPS and PPF payouts, ages and working days in some time zones, and the password strength score. If you kept a number from one of these, calculate it again.",
			"The PDF editor now puts text where you click on turned and cropped pages. The background remover has a mode for people. Compressing a transparent PNG no longer gives it a black background.",
			"77 pages that did the same job as another page were merged. Their old addresses lead to the one that stayed.",
		],
		tools: [
			["/text-to-speech", "a script of up to 4,096 characters as MP3 or WAV"],
			["/speech-to-text", "up to an hour of audio as text, on your own device"],
			["/online-markdown-editor", "write Markdown and see the page next to it"],
		],
	},
	{
		date: "29 December 2026",
		title: "Test your devices, open phone photos, plan savings",
		text: [],
		tools: [
			["/mic-test", "see whether the microphone hears you, and listen to it"],
			["/speaker-test", "left and right speaker one after the other"],
			["/webcam-test", "picture, resolution and frame rate of the camera"],
			["/gamepad-tester", "every button and stick of a controller"],
			["/mouse-test", "buttons, wheel and double clicks"],
			["/cps-test", "clicks per second"],
			["/reaction-time-test", "milliseconds from the signal to your click"],
			["/refresh-rate-test", "how many pictures a second your screen shows"],
			["/dead-pixel-test", "plain colors in full screen to find bad pixels"],
			["/heic-to-pdf", "iPhone photos as one PDF"],
			["/epub-to-pdf", "an e-book as pages to print"],
			["/signature-generator", "draw or type a signature and save it with a clear background"],
			["/online-notepad", "a text page that saves by itself in your browser"],
			["/teleprompter", "scrolling text while you speak to the camera"],
			["/hindi-typing-test", "timed Hindi passages with an Inscript, Remington GAIL or your own keyboard"],
			["/final-grade-calculator", "the marks you need in the last exam"],
			["/swp-calculator", "how long an invested sum lasts with a monthly withdrawal"],
			["/lumpsum-calculator", "what a single investment grows to"],
			["/concrete-calculator", "bags of cement, sand and stone for a slab"],
			["/coin-flip", "heads or tails, once or many times"],
			["/caesar-cipher", "shift letters, or find the shift of a secret text"],
			["/nato-phonetic-alphabet", "spell a name as Alfa, Bravo, Charlie"],
			["/meta-tag-checker", "title, description and preview of a web page"],
		],
	},
	{
		date: "12 December 2026",
		title: "Indian banking, salary and marks",
		text: [],
		tools: [
			["/ifsc-code-validator", "the parts of a branch code, and whether its form is right"],
			["/upi-id-validator", "check the form of a UPI ID and make a payment link"],
			["/indian-number-formatter", "digits grouped as lakh and crore"],
			["/nps-calculator", "pension and lump sum at retirement"],
			["/sukanya-samriddhi-yojana-calculator", "maturity value of the scheme for a daughter"],
			["/notice-period-calculator", "your last working day"],
			["/salary-hike-calculator", "the new salary after a raise"],
			["/marks-to-percentage-calculator", "marks of several subjects as one percentage"],
			["/quotation-generator", "a price offer as PDF"],
			["/typing-speed-test", "words per minute and errors"],
			["/data-size-converter", "KB, MB and GB in both ways of counting"],
			["/paper-size-converter", "A4, Letter and other sheets in mm, inches and pixels"],
			["/env-file-converter", "a .env file as JSON, or as Docker, Compose and Kubernetes settings"],
			["/snowflake-id-decoder", "the date inside a Discord or X post ID"],
		],
	},
	{
		date: "8 December 2026",
		title: "Many small tools for pictures, PDF, sound and video",
		text: ["The biggest addition of the year, with several hundred pages. These are good places to start:"],
		tools: [
			["/pdf-redact", "remove words from a PDF, not only cover them"],
			["/pdf-organizer", "move, turn and delete pages"],
			["/heic-converter", "iPhone photos as JPG, PNG or WebP"],
			["/audio-to-mp3", "the sound of a video, or another audio file, as MP3"],
			["/video-trim", "cut the start and end of a video"],
			["/screen-recorder", "record a tab, a window or the screen"],
		],
	},
	{
		date: "November 2026",
		title: "Broken pages removed",
		text: ["Tools that needed a server this site does not have, and pages whose tool did not do what the title said, were removed. Their addresses lead to the nearest tool that works."],
	},
];

export default function NewToolsPage() {
	const tool = {
		id: "new-tools",
		name: "New Tools",
		description: "What was added, fixed or merged on SopKit, newest first.",
		route: "/new-tools",
		category: "company",
	};

	return (
		<ToolLayout breadcrumbs={[]} tool={tool} relatedTools={[]}>
			<div className="mx-auto max-w-3xl space-y-12 py-6">
				{ENTRIES.map((entry) => {
					const tools = (entry.tools ?? []).flatMap(([route, note]) => {
						const known = getToolByRoute(route);
						return known ? [{ route, note, name: known.name }] : [];
					});
					return (
						<section key={entry.date} className="space-y-4">
							<div>
								<p className="text-sm text-muted-foreground">{entry.date}</p>
								<h2 className="mt-1 text-xl font-bold">{entry.title}</h2>
							</div>
							{entry.text.map((text) => <p key={text} className="leading-7 text-muted-foreground">{text}</p>)}
							{tools.length > 0 && (
								<ul className="ml-5 list-disc space-y-2 leading-7 text-muted-foreground">
									{tools.map(({ route, name, note }) => (
										<li key={route}>
											<Link href={route} className="font-medium text-primary underline underline-offset-2">{name}</Link>: {note}
										</li>
									))}
								</ul>
							)}
						</section>
					);
				})}
				<p className="leading-7 text-muted-foreground">
					Smaller changes are in the <a href="https://github.com/SopKit/sopkit.github.io/commits/main" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">history of the source code</a>.
					Something missing? <Link href="/contact" className="text-primary underline underline-offset-2">Write to us</Link>.
				</p>
			</div>
		</ToolLayout>
	);
}

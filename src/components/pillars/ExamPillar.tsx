/**
 * @file src/components/pillars/ExamPillar.tsx
 * @description Lead section of /exam-tools. Every KB range and pixel size is
 * read from `src/lib/exam/exam-rules.ts`, the file that also drives the
 * resizers, so this page cannot fall behind them.
 */

import {
	ArrowRightLeft,
	CalendarDays,
	FileCheck,
	FileImage,
	FileText,
	Image as ImageIcon,
	Scale,
	Scissors,
	User,
} from "lucide-react";

import Link from "@/components/shared/AppLink";
import { kbWindow, PDF_RULES, RULE_SETS, RULES_CHECKED_ON, type RuleSet, type RuleSetId, type UploadRule } from "@/lib/exam/exam-rules";
import { PASSPORT_PHOTOS } from "@/lib/exam/passport-photos";

import { type PillarGroup, PillarGrid } from "./PillarGrid";

/** The upload a form asks for, or undefined when the form takes no such file. */
const upload = (form: RuleSetId, id: string): UploadRule | undefined =>
	(RULE_SETS[form] as RuleSet).uploads.find((entry) => entry.id === id && !entry.outOfUse);

const kb = (form: RuleSetId, id: string): string => {
	const rule = upload(form, id);
	return rule ? kbWindow(rule) : "";
};

const passport = (id: string) => PASSPORT_PHOTOS.find((entry) => entry.id === id);
const india = passport("india");
const certificate = PDF_RULES.find((rule) => rule.id === "neet-pdf");

const examTools: PillarGroup[] = [
	{
		title: "Photo and signature by form",
		description: "Each page opens with the KB range of the latest document we read for that form, and names the document.",
		tools: [
			{
				name: "UPSC Photo Resizer",
				icon: User,
				href: "/upsc-photo-resizer",
				desc: `photo.jpg of ${kb("upsc", "photo")}, and three signatures on one picture of ${kb("upsc", "signature")}`,
			},
			{
				name: "SSC Photo Resizer",
				icon: User,
				href: "/ssc-photo-resizer",
				desc: `Signature of ${kb("ssc", "signature")}. SSC takes the photo live, so there is no photo file to prepare`,
			},
			{
				name: "NEET Photo Resizer",
				icon: FileImage,
				href: "/neet-photo-resizer",
				desc: `Photo ${kb("neet", "photo")}, signature ${kb("neet", "signature")}, finger impressions ${kb("neet", "fingerprints")}`,
			},
			{
				name: "JEE Main Photo Resizer",
				icon: FileImage,
				href: "/jee-photo-resizer",
				desc: `Color photo ${kb("jee", "photo")}, signature ${kb("jee", "signature")}`,
			},
			{
				name: "CUET Photo Resizer",
				icon: FileImage,
				href: "/cuet-photo-resizer",
				desc: `Photo ${kb("cuet", "photo")}, signature ${kb("cuet", "signature")}, and the ID proof picture`,
			},
			{
				name: "IBPS Photo Resizer",
				icon: User,
				href: "/ibps-photo-resizer",
				desc: `Photo ${kb("ibps", "photo")}, signature, left thumb and handwritten declaration`,
			},
			{
				name: "RRB Group D Resizer",
				icon: User,
				href: "/rrb-group-d-photo-resizer",
				desc: `Signature of ${kb("railway", "signature")}. The photo is taken live in the form`,
			},
			{
				name: "PAN Card Photo Resizer",
				icon: User,
				href: "/pan-card-photo-resizer",
				desc: "Protean and UTIITSL ask for different sizes; choose the portal first",
			},
		],
	},
	{
		title: "One KB limit, any form",
		description: "For a form that is not listed above, or a certificate that is too heavy.",
		tools: [
			{ name: "Signature Resizer Under 20KB", icon: Scissors, href: "/signature-resizer-under-20kb", desc: "White paper, dark ink and a small file" },
			{ name: "Photo Compressor Under 50KB", icon: Scale, href: "/photo-compressor-under-50kb", desc: "Pick between more pixels and a cleaner picture" },
			{ name: "Compress PDF to 200 KB", icon: FileText, href: "/pdf-compressor-under-200kb", desc: "Shrinks a certificate and shows what it had to give up" },
			{
				name: "JPG to PDF for Exam Forms",
				icon: ArrowRightLeft,
				href: "/jpg-to-pdf-exam-forms",
				desc: certificate ? `Certificate photos in one PDF of ${kbWindow(certificate)}` : "Certificate photos in one PDF",
			},
		],
	},
	{
		title: "Before you upload",
		description: "Check a finished file, or make the prints a paper form still needs.",
		tools: [
			{ name: "Photo and Signature Size Checker", icon: FileCheck, href: "/form-image-size-checker", desc: "Compares type, KB, pixels and file name with the written rule" },
			{
				name: "Passport Photo Maker",
				icon: ImageIcon,
				href: "/passport-photo-maker",
				desc: india ? `A ${india.width} × ${india.height} px file or a sheet of ${india.widthMm} × ${india.heightMm} mm prints` : "An upload file or a sheet of prints",
			},
			{ name: "Add Name and Date to Photo", icon: CalendarDays, href: "/photo-name-date-editor", desc: "Adds a strip with name and date, if your notice asks for one" },
		],
	},
];

const TABLE_FORMS: { form: RuleSetId; live?: boolean }[] = [
	{ form: "ssc", live: true },
	{ form: "upsc" },
	{ form: "neet" },
	{ form: "jee" },
	{ form: "cuet" },
	{ form: "ibps" },
	{ form: "railway", live: true },
	{ form: "pan-protean" },
	{ form: "pan-utiitsl" },
];

function pixelText({ pixels }: UploadRule): string | null {
	if (!pixels) return null;
	if (pixels.type === "range") return `${pixels.min} to ${pixels.max} px a side`;
	const size = `${pixels.width} × ${pixels.height} px`;
	return pixels.type === "preferred" ? `${size} preferred` : pixels.type === "minimum" ? `at least ${size}` : size;
}

function RuleCell({ rule, live }: { rule: UploadRule | undefined; live?: boolean }) {
	if (!rule) return <span>{live ? "Taken live in the form" : "Not asked for"}</span>;
	const pixels = pixelText(rule);
	return (
		<>
			{kbWindow(rule)}
			{pixels && <span className="block text-xs text-muted-foreground">{pixels}</span>}
		</>
	);
}

export default function ExamPillar() {
	return (
		<div className="space-y-16">
			<PillarGrid groups={examTools} />

			<section className="space-y-6">
				<div className="space-y-2">
					<h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">What each form asks for</h2>
					<p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
						Taken from the documents in the last column, which we opened on {RULES_CHECKED_ON}. Where no pixel size is shown, the document gives none. A new
						notice can change any of this, so compare it with the one for your own exam.
					</p>
				</div>
				<div className="overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Upload rules by form">
					<table className="w-full min-w-[42rem] border-collapse text-left text-sm">
						<thead>
							<tr className="border-b border-border text-muted-foreground">
								<th scope="col" className="px-4 py-3 font-medium">Form</th>
								<th scope="col" className="px-4 py-3 font-medium">Photo</th>
								<th scope="col" className="px-4 py-3 font-medium">Signature</th>
								<th scope="col" className="px-4 py-3 font-medium">Document</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-border">
							{TABLE_FORMS.map(({ form, live }) => {
								const rules: RuleSet = RULE_SETS[form];
								return (
									<tr key={form} className="align-top text-foreground">
										<th scope="row" className="px-4 py-3 font-semibold">{rules.name}</th>
										<td className="px-4 py-3">
											<RuleCell rule={upload(form, "photo")} live={live} />
										</td>
										<td className="px-4 py-3">
											<RuleCell rule={upload(form, "signature")} />
										</td>
										<td className="px-4 py-3">
											<a href={rules.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
												{rules.document}
											</a>
											<span className="block text-xs text-muted-foreground">{rules.documentDate}</span>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
				<div className="grid grid-cols-1 gap-6 text-sm leading-relaxed text-muted-foreground md:grid-cols-3">
					<div className="space-y-2">
						<h3 className="text-base font-semibold text-foreground">Live photos</h3>
						<p>
							SSC and the railway boards open your camera inside the form. Both turn down a picture taken of an older photo, so do that step in daylight, in
							front of a plain wall, without cap or glasses.
						</p>
					</div>
					<div className="space-y-2">
						<h3 className="text-base font-semibold text-foreground">There is a lower limit too</h3>
						<p>
							A signature squeezed to 6 KB fails wherever the range starts at 10 KB. The resizers aim for the whole range, not only for the
							upper end.
						</p>
					</div>
					<div className="space-y-2">
						<h3 className="text-base font-semibold text-foreground">Your files stay with you</h3>
						<p>The pictures and certificates are changed by your own browser. None of the tools on this page sends them to a server.</p>
					</div>
				</div>
			</section>
		</div>
	);
}

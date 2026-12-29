"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Check, FileText, Target, X } from "lucide-react";
import {
	ToolShell,
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { matchTerms, readChecks, type FileFacts } from "@/lib/writers/resume-check";

const MAX_BYTES = 15 * 1_048_576;

interface LoadedFile extends FileFacts {
	name: string;
}

/** Reads the text layer in the order it is stored, which is what simple parsers do too. */
async function readPdf(file: File): Promise<{ text: string; pages: number }> {
	const { loadPdfJs } = await import("@/lib/pdfjs");
	const pdfjs = await loadPdfJs();
	const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
	try {
		const doc = await task.promise;
		const pages: string[] = [];
		for (let i = 1; i <= Math.min(doc.numPages, 20); i += 1) {
			const content = await (await doc.getPage(i)).getTextContent();
			let line = "";
			let lastY: number | null = null;
			for (const item of content.items) {
				if (!("str" in item)) continue;
				const y = item.transform[5] as number;
				if (lastY !== null && Math.abs(y - lastY) > 2 && line && !line.endsWith("\n")) line += "\n";
				line += item.str;
				if (item.hasEOL) line += "\n";
				if (item.str.trim()) lastY = y;
			}
			pages.push(line);
		}
		return { text: pages.join("\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim(), pages: doc.numPages };
	} finally {
		await task.destroy();
	}
}

async function readFile(file: File): Promise<{ text: string; pages?: number }> {
	if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") return readPdf(file);
	if (/\.docx$/i.test(file.name)) {
		const mammoth = await import("mammoth");
		const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
		return { text: result.value.replace(/\n{3,}/g, "\n\n").trim() };
	}
	return { text: (await file.text()).trim() };
}

function loadError(file: File, error: unknown): string {
	const name = error instanceof Error ? error.name : "";
	if (name === "PasswordException") return `${file.name} is password-protected. Remove the password first: employers' systems cannot open it either.`;
	return `${file.name} could not be read. It may be damaged. Paste the text instead.`;
}

export default function ResumeATSChecker() {
	const [resume, setResume] = useState("");
	const [job, setJob] = useState("");
	const [file, setFile] = useState<LoadedFile | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);
	const run = useRef(0);

	const resumeText = useDeferredValue(resume);
	const jobText = useDeferredValue(job);
	const terms = useMemo(() => matchTerms(resumeText, jobText), [resumeText, jobText]);
	const checks = useMemo(() => (resumeText.trim() ? readChecks(resumeText, file ?? {}) : []), [resumeText, file]);

	const found = terms.filter((term) => term.found);
	const missing = terms.filter((term) => !term.found);
	const percent = terms.length > 0 ? Math.round((found.length / terms.length) * 100) : 0;
	const passed = checks.filter((check) => check.ok).length;

	const load = async (files: File[]) => {
		const next = files[0];
		if (!next) return;
		const id = ++run.current;
		setError(null);
		if (!/\.(pdf|docx|txt|md)$/i.test(next.name)) {
			setError(/\.doc$/i.test(next.name) ? "Old .doc files cannot be read here. Save it as .docx or PDF." : "Choose a PDF, .docx or .txt file.");
			return;
		}
		if (next.size > MAX_BYTES) {
			setError("That file is over 15 MB, far larger than employers' systems accept. Export a smaller copy.");
			return;
		}
		setBusy(true);
		try {
			const result = await readFile(next);
			if (id !== run.current) return;
			if (result.text.length < 40) {
				setError(`${next.name} has almost no text in it. It is probably a scan or an image, and an employer's system would see the same: nothing. Export it from the program you wrote it in.`);
				return;
			}
			setResume(result.text);
			setFile({ name: next.name, pages: result.pages, bytes: next.size });
		} catch (cause) {
			if (id === run.current) setError(loadError(next, cause));
		} finally {
			if (id === run.current) setBusy(false);
		}
	};

	const clear = () => {
		run.current += 1;
		setBusy(false);
		setResume("");
		setFile(null);
		setError(null);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<FileText className="h-4 w-4" aria-hidden="true" />} title="Your resume" />
						<ToolDropzone
							title={busy ? "Reading the file..." : "Choose your resume"}
							subtitle="PDF, Word (.docx) or .txt"
							accept=".pdf,.docx,.txt,.md"
							onFiles={load}
							disabled={busy}
							enablePaste={false}
							className="p-5 md:p-6"
						/>
						{error ? (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						) : null}
						{file ? (
							<ToolFileBar>
								<span className="min-w-0 break-all">{file.name}</span>
								<span>{file.pages ? `${file.pages} ${file.pages === 1 ? "page" : "pages"}` : null}</span>
							</ToolFileBar>
						) : null}
						<ToolField
							label="Text software reads from it"
							hint={file ? "Read it from top to bottom. If two columns are mixed together or a section is missing here, other software can stumble in the same place." : "Or paste the text here."}
						>
							<Textarea
								value={resume}
								onChange={(event) => {
									setResume(event.target.value);
									if (file) setFile(null);
								}}
								className="min-h-60"
							/>
						</ToolField>
						{resume ? (
							<Button type="button" variant="ghost" size="sm" onClick={clear}>
								Clear resume
							</Button>
						) : null}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle icon={<Target className="h-4 w-4" aria-hidden="true" />} title="The job" />
						<ToolField label="Job advert" hint="Paste the duties and requirements. Leave out the part about the company, which only adds noise.">
							<Textarea value={job} onChange={(event) => setJob(event.target.value)} className="min-h-48" />
						</ToolField>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Words from the advert" />
						{terms.length === 0 ? (
							<p className="text-sm">{job.trim() ? "No skills or duties found in that text. Paste more of the advert." : "Paste a job advert to see which of its terms your resume uses."}</p>
						) : !resume.trim() ? (
							<>
								<p className="text-sm">The advert uses these terms. Add your resume to compare.</p>
								<TermList terms={terms} />
							</>
						) : (
							<>
								<p className="text-2xl font-bold">
									{found.length} of {terms.length} <span className="text-base font-medium">({percent}%)</span>
								</p>
								<Progress value={percent} aria-label="Share of advert terms found in the resume" className="h-2" />
								{missing.length > 0 ? (
									<div className="space-y-2">
										<p className="text-sm font-medium">Not in your resume</p>
										<TermList terms={missing} />
										<p className="text-xs text-(--color-text-secondary)">Add one only if it is true, in the job where you used it.</p>
									</div>
								) : null}
								{found.length > 0 ? (
									<div className="space-y-2">
										<p className="text-sm font-medium">Found</p>
										<TermList terms={found} found />
									</div>
								) : null}
							</>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Can software read it?" />
						{checks.length === 0 ? (
							<p className="text-sm">Add your resume to run the checks.</p>
						) : (
							<>
								<p className="text-2xl font-bold">
									{passed} of {checks.length} <span className="text-base font-medium">checks passed</span>
								</p>
								<ul className="space-y-2 text-sm">
									{[...checks].sort((a, b) => Number(a.ok) - Number(b.ok)).map((check) => (
										<li key={check.id} className="flex items-start gap-2">
											{check.ok ? (
												<Check className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-success)" aria-label="Passed" />
											) : (
												<X className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-error)" aria-label="Needs work" />
											)}
											<span>{check.text}</span>
										</li>
									))}
								</ul>
							</>
						)}
					</ToolPanel>
					<p className="text-xs leading-relaxed text-(--color-text-secondary)">
						Employers use different systems, and this is not a score from any of them. It counts matching words and tests what plain software can read.
					</p>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

function TermList({ terms, found = false }: { terms: { term: string; uses: number }[]; found?: boolean }) {
	return (
		<ul className="flex flex-wrap gap-2">
			{terms.map((item) => (
				<li
					key={item.term}
					className={`max-w-full rounded-full border px-2.5 py-1 text-xs break-words text-(--color-text-primary) ${found ? "border-(--color-border) bg-(--color-background-muted)" : "border-(--color-border-emphasized)"}`}
				>
					{item.term}
					{item.uses > 1 ? <span className="text-(--color-text-secondary)"> x{item.uses}</span> : null}
				</li>
			))}
		</ul>
	);
}

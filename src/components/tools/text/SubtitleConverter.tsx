"use client";

import { Check, Copy, Download, FolderArchive, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ToolDropzone, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type Conversion, ENCODINGS, type SubtitleFormat, guessEncoding, renameSubtitle, srtToVtt, vttToSrt } from "@/lib/text/subtitle-convert";

interface OpenedFile {
	id: number;
	name: string;
	bytes: Uint8Array;
	encoding: string;
	/** False when the bytes are not Unicode, so the encoding is only a guess. */
	certain: boolean;
}

type Outcome = { value: Conversion } | { error: string };

const SAMPLES: Record<SubtitleFormat, string> = {
	srt: "1\n00:00:01,000 --> 00:00:03,500\n<i>Previously...</i>\n\n2\n00:00:04,200 --> 00:00:06,000\n{\\an8}Paris, 1984\n",
	vtt: "WEBVTT\n\n00:01.000 --> 00:03.500\n<v Anna>Did you hear that?\n\n00:04.200 --> 00:06.000 line:0\nParis, 1984\n",
};

const MAX_BYTES = 20 * 1024 * 1024;

function save(blob: Blob, name: string) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function SubtitleConverter({ from }: { from: SubtitleFormat }) {
	const to: SubtitleFormat = from === "srt" ? "vtt" : "srt";
	const fromName = from === "srt" ? "SRT" : "WebVTT";
	const toName = to === "srt" ? "SRT" : "WebVTT";
	const [text, setText] = useState(SAMPLES[from]);
	const [files, setFiles] = useState<OpenedFile[]>([]);
	const [speakers, setSpeakers] = useState(true);
	const [message, setMessage] = useState("");
	const [copied, setCopied] = useState(false);
	const nextId = useRef(1);
	const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const ids = useId();

	useEffect(
		() => () => {
			if (copyTimer.current) clearTimeout(copyTimer.current);
		},
		[],
	);

	const results = useMemo(() => {
		const convert = (source: string): Outcome => {
			try {
				return { value: from === "srt" ? srtToVtt(source) : vttToSrt(source, { speakers }) };
			} catch (error) {
				return { error: error instanceof Error ? error.message : "This text could not be converted." };
			}
		};
		if (!files.length) return [{ id: 0, name: `subtitles.${from}`, outcome: convert(text) }];
		return files.map((file) => ({ id: file.id, name: file.name, outcome: convert(new TextDecoder(file.encoding).decode(file.bytes)) }));
	}, [files, text, from, speakers]);

	const open = async (incoming: File[]) => {
		setMessage("");
		const tooLarge = incoming.filter((file) => file.size > MAX_BYTES);
		const opened = await Promise.all(
			incoming
				.filter((file) => file.size <= MAX_BYTES)
				.map(async (file) => {
					const bytes = new Uint8Array(await file.arrayBuffer());
					return { id: nextId.current++, name: file.name, bytes, ...guessEncoding(bytes) };
				}),
		);
		if (tooLarge.length) setMessage(`${tooLarge.map((file) => file.name).join(", ")} is over 20 MB, which is far larger than a subtitle file. Check that you picked the right file.`);
		setFiles((current) => [...current, ...opened]);
	};

	const blobOf = (value: string) => new Blob([value], { type: to === "vtt" ? "text/vtt" : "application/x-subrip" });

	const copy = async (value: string) => {
		try {
			await navigator.clipboard.writeText(value);
			setCopied(true);
			if (copyTimer.current) clearTimeout(copyTimer.current);
			copyTimer.current = setTimeout(() => setCopied(false), 1800);
		} catch {
			setMessage("The browser blocked copying. Select the text in the result box and copy it yourself.");
		}
	};

	const saveAll = async () => {
		const { makeZip } = await import("@/lib/files/zip-write");
		const files: { path: string; file: Blob }[] = [];
		const used = new Set<string>();
		for (const { id, name, outcome } of results) {
			if ("error" in outcome) continue;
			let target = renameSubtitle(name, to);
			if (used.has(target)) target = `${id}-${target}`;
			used.add(target);
			files.push({ path: target, file: new Blob([outcome.value.text]) });
		}
		save(await makeZip(files), `subtitles-${to}.zip`);
	};

	const good = results.filter((result) => "value" in result.outcome).length;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title={`${fromName} subtitles`} />
				<ToolDropzone
					title={`Drop .${from} files or click to browse`}
					subtitle="Several files at once are fine"
					accept={from === "srt" ? ".srt,.txt,application/x-subrip,text/plain" : ".vtt,.txt,text/vtt,text/plain"}
					multiple
					onFiles={(incoming) => void open(incoming)}
				/>
				{files.length === 0 ? (
					<div className="space-y-2">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<Label htmlFor={`${ids}-in`}>{`Or paste ${fromName} text`}</Label>
							{text && (
								<Button type="button" variant="ghost" size="sm" onClick={() => setText("")}>
									<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
									Clear text
								</Button>
							)}
						</div>
						<Textarea id={`${ids}-in`} value={text} onChange={(event) => setText(event.target.value)} rows={9} spellCheck={false} className="font-mono text-sm" />
					</div>
				) : (
					<Button type="button" variant="outline" size="sm" onClick={() => setFiles([])}>
						<RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
						Remove files and paste text instead
					</Button>
				)}
				{from === "vtt" && (
					<div className="flex items-center justify-between gap-3">
						<Label htmlFor={`${ids}-speakers`}>Write speaker names before their lines</Label>
						<Switch id={`${ids}-speakers`} checked={speakers} onCheckedChange={setSpeakers} />
					</div>
				)}
				{message && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{message}
					</p>
				)}
			</ToolPanel>

			{results.length > 1 && good > 1 && (
				<Button type="button" onClick={() => void saveAll()}>
					<FolderArchive aria-hidden="true" className="h-4 w-4" />
					{`Download ${good} files as ZIP`}
				</Button>
			)}

			{results.map(({ id, name, outcome }) => {
				const file = files.find((item) => item.id === id);
				return (
					<ToolPanel key={id}>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<ToolSectionTitle title={file ? <span className="break-all normal-case">{renameSubtitle(name, to)}</span> : `${toName} result`} />
							{"value" in outcome && (
								<div className="flex flex-wrap gap-2">
									{results.length === 1 && (
										<Button type="button" variant="outline" size="sm" onClick={() => void copy(outcome.value.text)}>
											{copied ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <Copy aria-hidden="true" className="h-3.5 w-3.5" />}
											{copied ? "Copied" : "Copy"}
										</Button>
									)}
									<Button type="button" size="sm" onClick={() => save(blobOf(outcome.value.text), renameSubtitle(name, to))}>
										<Download aria-hidden="true" className="h-3.5 w-3.5" />
										{`Download .${to}`}
									</Button>
								</div>
							)}
						</div>
						{file && !file.certain && (
							<ToolField
								label="Text encoding of this file"
								htmlFor={`${ids}-encoding-${id}`}
								hint="This file is not saved as Unicode, so its encoding is a guess. If letters look wrong below, choose the right language."
							>
								<Select
									value={file.encoding}
									onValueChange={(encoding) => setFiles((current) => current.map((item) => (item.id === id ? { ...item, encoding } : item)))}
								>
									<SelectTrigger id={`${ids}-encoding-${id}`} className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{ENCODINGS.map((item) => (
											<SelectItem key={item.value} value={item.value}>
												{item.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
						)}
						{"value" in outcome ? (
							<>
								<p role="status" className="text-sm text-(--color-text-secondary)">
									{outcome.value.cueCount} {outcome.value.cueCount === 1 ? "caption" : "captions"} converted
								</p>
								{outcome.value.notes.length > 0 && (
									<ul className="list-disc space-y-1 pl-5 text-sm text-(--color-text-primary)">
										{outcome.value.notes.map((note) => (
											<li key={note}>{note}</li>
										))}
									</ul>
								)}
								<Textarea
									aria-label={`${toName} result`}
									readOnly
									value={outcome.value.text}
									rows={results.length > 1 ? 5 : 11}
									spellCheck={false}
									className="font-mono text-sm"
								/>
							</>
						) : (
							<p role="alert" className="text-sm font-medium text-(--color-text-error)">
								{outcome.error}
							</p>
						)}
					</ToolPanel>
				);
			})}
		</ToolShell>
	);
}

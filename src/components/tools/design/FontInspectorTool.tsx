"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, ErrorNote, PRE_CLASS, ResultHeader, SELECT_CLASS } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { coverage, type FontInfo, fontFaceRule, missingFrom, readFont } from "@/lib/fonts/inspect";

const SAMPLE = "Sphinx of black quartz, judge my vow. 0123456789\nÀ Ç É Ñ Ö ß € £ ₹ “quotes” – dash";
const SHOWN = 256;

interface Opened {
	id: string;
	file: string;
	size: number;
	info: FontInfo | null;
	note: string;
}

const short = (text: string, limit = 280) => (text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text);
const showSize = (bytes: number) => (bytes < 1024 ? `${bytes} bytes` : `${(bytes / 1024).toFixed(1)} KB`);
const hex = (code: number) => `U+${code.toString(16).toUpperCase().padStart(4, "0")}`;

export default function FontInspectorTool() {
	const [opened, setOpened] = useState<Opened | null>(null);
	const [problem, setProblem] = useState("");
	const [sample, setSample] = useState(SAMPLE);
	const [size, setSize] = useState(36);
	const [axes, setAxes] = useState<Record<string, number>>({});
	const [block, setBlock] = useState("");
	const face = useRef<FontFace | null>(null);
	const run = useRef(0);

	const forget = () => {
		if (face.current) document.fonts.delete(face.current);
		face.current = null;
	};
	useEffect(
		() => () => {
			run.current += 1;
			forget();
		},
		[],
	);

	const open = async ([file]: File[]) => {
		if (!file) return;
		run.current += 1;
		const mine = run.current;
		setProblem("");
		const buffer = await file.arrayBuffer();
		const id = `inspected-${mine}`;
		let info: FontInfo | null = null;
		let note = "";
		try {
			info = await readFont(new Uint8Array(buffer));
		} catch (error) {
			note = error instanceof Error ? error.message : String(error);
		}
		const next = new FontFace(id, buffer, { weight: "1 1000", stretch: "1% 1000%" });
		let drawn = true;
		try {
			await next.load();
		} catch {
			drawn = false;
		}
		if (mine !== run.current) return;
		forget();
		if (!drawn && !info) {
			setOpened(null);
			setProblem(note);
			return;
		}
		if (drawn) {
			document.fonts.add(next);
			face.current = next;
		} else note = "The browser refuses to draw this font, so the samples show another one. The details come from the file.";
		setAxes(Object.fromEntries(info?.axes.map((axis) => [axis.tag, axis.normal]) ?? []));
		setBlock("");
		setOpened({ id, file: file.name, size: file.size, info, note });
	};

	const info = opened?.info;
	const blocks = useMemo(() => (info ? coverage(info.characters) : []), [info]);
	const settled = useDeferredValue(sample);
	const missing = info ? missingFrom(settled, info.characters) : [];
	const chosen = blocks.find((entry) => entry.name === block) ?? blocks[0];
	const style = opened
		? { fontFamily: `"${opened.id}", sans-serif`, fontWeight: axes.wght ?? 400, fontVariationSettings: Object.entries(axes).map(([tag, value]) => `"${tag}" ${value}`).join(", ") || undefined }
		: {};
	const rule = opened && info ? fontFaceRule(info, opened.file) : "";

	const rows: [string, string][] = info && opened
		? ([
				["Family", info.family],
				["Style", info.style],
				["PostScript name", info.postscriptName],
				["Version", info.version],
				["Format", `${info.format}, ${info.outlines === "none" ? "no outlines" : `${info.outlines} outlines`}${info.color ? ", color glyphs" : ""}, ${showSize(opened.size)}`],
				["Weight", info.weight === null ? "not stated" : `${info.weight}${info.italic ? ", italic" : ""}${info.monospace ? ", fixed width" : ""}`],
				["Glyphs", `${info.glyphs.toLocaleString("en-US")} glyphs for ${info.characters.length.toLocaleString("en-US")} characters`],
				["Units per em", String(info.unitsPerEm)],
				["Ascender, descender, line gap", `${info.ascender}, ${info.descender}, ${info.lineGap}`],
				["x-height, cap height", info.xHeight ? `${info.xHeight}, ${info.capHeight}` : ""],
				["OpenType features", info.features.join(", ")],
				["Named styles", info.instances.join(", ")],
				["Embedding permission", info.embedding],
				["Designer", info.designer],
				["Maker", info.maker],
				["Copyright", short(info.copyright)],
				["License", short(info.license)],
				["License address", info.licenseUrl],
				["Fonts in the collection", info.fonts > 1 ? `${info.fonts}; this is the first one` : ""],
			] as [string, string][]).filter(([, value]) => value)
		: [];

	return (
		<>
			<ToolPanel>
				<ToolDropzone title="Drop a font file here, or click to choose" subtitle="TTF, OTF, WOFF, WOFF2 or TTC" accept=".ttf,.otf,.woff,.woff2,.ttc,.otc,font/*" className="p-5" onFiles={(files) => void open(files)} />
				{!opened && !problem && <div className="text-sm text-(--color-text-secondary)">You get the names, weight, license and embedding permission, the characters it has, its variable axes, a sample you can type into and the @font-face rule.</div>}
				{problem && <ErrorNote>{problem}</ErrorNote>}
			</ToolPanel>

			{opened && (
				<>
					<ToolPanel>
						<ResultHeader title={info?.fullName || info?.family || opened.file} />
						{opened.note && <ErrorNote>{opened.note}</ErrorNote>}
						<div className="min-h-24 overflow-x-auto whitespace-pre-wrap break-words text-(--color-text-primary)" style={{ ...style, fontSize: size, lineHeight: 1.35 }} data-testid="specimen">
							{sample}
						</div>
						{missing.length > 0 && (
							<div role="status" className="text-sm text-(--color-text-secondary)">
								Not in this font, so another font draws them: {missing.slice(0, 40).join(" ")}
							</div>
						)}
						<div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
							<ToolField label={`Size: ${size} px`} fieldId="font-size">
								<Slider aria-label="Size" value={[size]} min={10} max={160} step={1} onValueChange={([value]) => setSize(value)} />
							</ToolField>
							{!info && (
								<ToolField label={`Weight: ${axes.wght ?? 400}`} fieldId="font-weight" hint="Only a variable font changes.">
									<Slider aria-label="Weight" value={[axes.wght ?? 400]} min={100} max={900} step={10} onValueChange={([value]) => setAxes({ wght: value })} />
								</ToolField>
							)}
							{info?.axes.map((axis) => (
								<ToolField key={axis.tag} label={`${axis.name} (${axis.tag}): ${axes[axis.tag]}`} fieldId={`axis-${axis.tag}`}>
									<Slider aria-label={axis.name} value={[axes[axis.tag]]} min={axis.min} max={axis.max} step={axis.max - axis.min > 20 ? 1 : 0.01} onValueChange={([value]) => setAxes((current) => ({ ...current, [axis.tag]: value }))} />
								</ToolField>
							))}
						</div>
						<ToolField label="Sample text" fieldId="font-sample">
							<Textarea id="font-sample" rows={3} value={sample} onChange={(event) => setSample(event.target.value)} />
						</ToolField>
					</ToolPanel>

					{info && (
						<ToolPanel>
							<ResultHeader title="What the file says">
								<CopyButton text={rows.map(([term, detail]) => `${term}: ${detail}`).join("\n")} label="Copy details" />
							</ResultHeader>
							<dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
								{rows.map(([term, detail]) => (
									<div key={term} className="min-w-0">
										<dt className="text-xs text-(--color-text-secondary)">{term}</dt>
										<dd className="whitespace-pre-line break-words text-(--color-text-primary)">{detail}</dd>
									</div>
								))}
							</dl>
						</ToolPanel>
					)}

					{chosen && (
						<ToolPanel>
							<ToolSectionTitle>Characters</ToolSectionTitle>
							<ToolField label="Unicode block" fieldId="font-block">
								<select id="font-block" className={SELECT_CLASS} value={chosen.name} onChange={(event) => setBlock(event.target.value)}>
									{blocks.map((entry) => (
										<option key={entry.name} value={entry.name}>
											{entry.name}: {entry.has.length} of {entry.of}
										</option>
									))}
								</select>
							</ToolField>
							<ul className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1.5" aria-label={`Characters of ${chosen.name}`}>
								{chosen.has.slice(0, SHOWN).map((code) => (
									<li key={code} title={hex(code)} className="flex h-12 items-center justify-center overflow-hidden rounded-(--radius-container) border border-(--color-border) text-2xl text-(--color-text-primary)" style={style}>
										{String.fromCodePoint(code)}
									</li>
								))}
							</ul>
							{chosen.has.length > SHOWN && <div className="text-sm text-(--color-text-secondary)">The first {SHOWN} of {chosen.has.length.toLocaleString("en-US")} are shown.</div>}
						</ToolPanel>
					)}

					{rule && (
						<ToolPanel>
							<ResultHeader title="@font-face rule">
								<CopyButton text={rule} label="Copy CSS" />
							</ResultHeader>
							<pre className={PRE_CLASS} tabIndex={0} aria-label="CSS">
								{rule}
							</pre>
						</ToolPanel>
					)}
				</>
			)}
		</>
	);
}

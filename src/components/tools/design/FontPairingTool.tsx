"use client";

import { ArrowUpDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CopyButton, ErrorNote, PRE_CLASS, ResultHeader, SaveButton, SELECT_CLASS } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { fontFaceRule, readFont } from "@/lib/fonts/inspect";
import { firstInstalled, type OwnFont, ownFontCss, pairingCss, STACKS } from "@/lib/fonts/stacks";

const PAIRS: { name: string; heading: string; body: string; weight: number }[] = [
	{ name: "Slab and sans", heading: "slab", body: "humanist", weight: 700 },
	{ name: "Sans and serif", heading: "geometric", body: "transitional", weight: 700 },
	{ name: "Didone and old style", heading: "didone", body: "old-style", weight: 400 },
	{ name: "Industrial and grotesque", heading: "industrial", body: "neo-grotesque", weight: 700 },
	{ name: "One family", heading: "system", body: "system", weight: 700 },
];

/** Used when the browser cannot unpack a WOFF2 file, so it is unknown whether the font is variable. */
const UNREAD_WEIGHT = { min: 100, max: 900 };

const TITLE = "The library stays open until ten";
const TEXT = "From Monday the reading room keeps its lights on for two more hours. Students asked for it in March, and the staff tried it for a month first.\n\nBring your card after 20:00: the side door on Mill Street is the only one that stays unlocked. The last loans are at 21:45.";

function SliderField({ label, value, onChange, min, max, step, unit = "" }: { label: string; value: number; onChange: (value: number) => void; min: number; max: number; step: number; unit?: string }) {
	const id = label.toLowerCase().replace(/\W+/g, "-");
	return (
		<ToolField label={`${label}: ${value}${unit}`} fieldId={id}>
			<Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={([next]) => onChange(next)} />
		</ToolField>
	);
}

export default function FontPairingTool() {
	const [heading, setHeading] = useState("slab");
	const [body, setBody] = useState("humanist");
	const [weight, setWeight] = useState(700);
	const [headingSize, setHeadingSize] = useState(40);
	const [headingLeading, setHeadingLeading] = useState(1.15);
	const [bodySize, setBodySize] = useState(18);
	const [bodyLeading, setBodyLeading] = useState(1.6);
	const [title, setTitle] = useState(TITLE);
	const [text, setText] = useState(TEXT);
	const [own, setOwn] = useState<OwnFont[]>([]);
	const [problem, setProblem] = useState("");
	const [installed, setInstalled] = useState<Record<string, string | null>>({});
	const loaded = useRef<FontFace[]>([]);

	useEffect(() => {
		setInstalled(Object.fromEntries(STACKS.map((stack) => [stack.id, firstInstalled(stack.css)])));
		const faces = loaded.current;
		return () => {
			for (const face of faces) document.fonts.delete(face);
		};
	}, []);

	const addFiles = async (files: File[]) => {
		setProblem("");
		for (const file of files) {
			const id = `own-${crypto.randomUUID()}`;
			try {
				const buffer = await file.arrayBuffer();
				const info = await readFont(new Uint8Array(buffer)).catch(() => null);
				const axis = info?.axes.find((entry) => entry.tag === "wght") ?? (info ? { min: info.weight ?? 400, max: info.weight ?? 400 } : UNREAD_WEIGHT);
				// The same descriptor as in the exported rule, so the sample shows what a page will show.
				const face = new FontFace(id, buffer, { weight: axis.min === axis.max ? `${axis.min}` : `${axis.min} ${axis.max}` });
				await face.load();
				document.fonts.add(face);
				loaded.current.push(face);
				const plain = file.name.replace(/\.\w+$/, "");
				const extension = file.name.split(".").pop()?.toLowerCase();
				const family = info?.family || plain;
				const font: OwnFont = {
					id,
					family,
					rule: fontFaceRule(info ?? { family, weight: 400, italic: false, axes: [{ tag: "wght", name: "Weight", normal: 400, ...UNREAD_WEIGHT }], format: extension === "woff2" ? "WOFF2" : extension === "woff" ? "WOFF" : extension === "otf" ? "OpenType (OTF)" : "TrueType (TTF)" }, file.name),
				};
				setOwn((current) => [...current, font]);
				setHeading(id);
			} catch {
				setProblem(`${file.name} did not open as a font.`);
			}
		}
	};

	const cssOf = (id: string, forPreview: boolean) => {
		const font = own.find((entry) => entry.id === id);
		if (font) return forPreview ? `"${font.id}", sans-serif` : ownFontCss(font.family);
		return (STACKS.find((stack) => stack.id === id) ?? STACKS[0]).css;
	};
	const note = (id: string) => {
		const font = own.find((entry) => entry.id === id);
		if (font) return "From your file";
		if (!(id in installed)) return "Looking up the font of this device";
		return installed[id] ? `This device shows ${installed[id]}` : "This device shows its default font of this kind";
	};
	const css = pairingCss(
		{ headingCss: cssOf(heading, false), headingWeight: weight, headingSize, headingLeading, bodyCss: cssOf(body, false), bodySize, bodyLeading },
		own.filter((font) => font.id === heading || font.id === body).map((font) => font.rule),
	);

	const choices = (
		<>
			{own.length > 0 && (
				<optgroup label="Your files">
					{own.map((font) => (
						<option key={font.id} value={font.id}>
							{font.family}
						</option>
					))}
				</optgroup>
			)}
			<optgroup label="Fonts of the device">
				{STACKS.map((stack) => (
					<option key={stack.id} value={stack.id}>
						{stack.name}
					</option>
				))}
			</optgroup>
		</>
	);

	return (
		<>
			<ToolPanel>
				<fieldset className="flex flex-wrap items-center gap-2">
					<legend className="mb-2 text-sm font-medium text-(--color-text-primary)">Start from a pair</legend>
					{PAIRS.map((pair) => (
						<Button
							key={pair.name}
							type="button"
							size="sm"
							variant={pair.heading === heading && pair.body === body ? "default" : "outline"}
							aria-pressed={pair.heading === heading && pair.body === body}
							onClick={() => {
								setHeading(pair.heading);
								setBody(pair.body);
								setWeight(pair.weight);
							}}
						>
							{pair.name}
						</Button>
					))}
				</fieldset>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Heading font" fieldId="heading-font" hint={note(heading)}>
						<select id="heading-font" className={SELECT_CLASS} value={heading} onChange={(event) => setHeading(event.target.value)}>
							{choices}
						</select>
					</ToolField>
					<ToolField label="Text font" fieldId="text-font" hint={note(body)}>
						<select id="text-font" className={SELECT_CLASS} value={body} onChange={(event) => setBody(event.target.value)}>
							{choices}
						</select>
					</ToolField>
				</div>
				<Button
					type="button"
					size="sm"
					variant="outline"
					onClick={() => {
						setHeading(body);
						setBody(heading);
					}}
				>
					<ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
					Swap the fonts
				</Button>
			</ToolPanel>

			<ToolPanel>
				<div className="space-y-4 break-words text-(--color-text-primary)" data-testid="specimen">
					<div role="img" aria-label={`Heading sample: ${title}`} style={{ fontFamily: cssOf(heading, true), fontWeight: weight, fontSize: headingSize, lineHeight: headingLeading, textWrap: "balance" }}>
						{title}
					</div>
					<div className="max-w-[65ch] space-y-4" style={{ fontFamily: cssOf(body, true), fontSize: bodySize, lineHeight: bodyLeading }}>
						{text.split(/\n{2,}/).map((paragraph, index) => (
							<div key={index}>{paragraph}</div>
						))}
					</div>
				</div>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle>Size and spacing</ToolSectionTitle>
				<div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
					<SliderField label="Heading size" value={headingSize} onChange={setHeadingSize} min={18} max={96} step={1} unit=" px" />
					<SliderField label="Text size" value={bodySize} onChange={setBodySize} min={12} max={28} step={1} unit=" px" />
					<SliderField label="Heading line height" value={headingLeading} onChange={setHeadingLeading} min={0.9} max={1.8} step={0.05} />
					<SliderField label="Text line height" value={bodyLeading} onChange={setBodyLeading} min={1} max={2.2} step={0.05} />
					<SliderField label="Heading weight" value={weight} onChange={setWeight} min={100} max={900} step={100} />
				</div>
				<ToolField label="Sample heading" fieldId="sample-heading">
					<Textarea id="sample-heading" rows={1} value={title} onChange={(event) => setTitle(event.target.value)} />
				</ToolField>
				<ToolField label="Sample text" fieldId="sample-text">
					<Textarea id="sample-text" rows={4} value={text} onChange={(event) => setText(event.target.value)} />
				</ToolField>
			</ToolPanel>

			<ToolPanel>
				<ResultHeader title="CSS">
					<CopyButton text={css} label="Copy CSS" />
					<SaveButton content={css} name="fonts.css" type="text/css" />
				</ResultHeader>
				<pre className={PRE_CLASS} tabIndex={0} aria-label="CSS">
					{css}
				</pre>
			</ToolPanel>

			<ToolPanel>
				<ToolDropzone title="Try your own font files" subtitle="TTF, OTF, WOFF or WOFF2. They stay in this tab." accept=".ttf,.otf,.woff,.woff2,font/*" multiple className="p-5" onFiles={(files) => void addFiles(files)} />
				{problem && <ErrorNote>{problem}</ErrorNote>}
			</ToolPanel>
		</>
	);
}

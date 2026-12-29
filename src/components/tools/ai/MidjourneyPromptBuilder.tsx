"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { buildMidjourney, type MidjourneyOptions, supports, VERSIONS, type Version } from "@/lib/ai/image-prompt";

const MODIFIERS: { label: string; options: string[] }[] = [
	{ label: "Medium", options: ["photograph", "35mm film photograph", "watercolour painting", "oil painting", "gouache illustration", "ink drawing", "charcoal sketch", "linocut print", "ukiyo-e woodblock print", "flat vector illustration", "isometric 3D render", "claymation", "paper cut-out", "pixel art", "minimal logo"] },
	{ label: "Light", options: ["golden hour light", "overcast daylight", "soft window light", "studio softbox lighting", "rim lighting", "candlelight", "neon light", "moonlight", "hard midday sun", "backlit silhouette", "volumetric light rays"] },
	{ label: "Camera", options: ["85mm lens", "wide-angle 24mm lens", "macro close-up", "low angle", "bird's-eye view", "aerial view", "shallow depth of field", "long exposure", "fisheye lens", "tilt-shift", "centred, symmetrical framing"] },
	{ label: "Mood", options: ["calm", "cheerful", "cosy", "dramatic", "eerie", "melancholic", "nostalgic", "playful", "grand"] },
	{ label: "Colour", options: ["pastel palette", "muted earth tones", "teal and orange", "monochrome", "black and white, high contrast", "cool blue tones", "warm tones", "bright primary colours", "two-colour palette"] },
	{ label: "Setting", options: ["plain white background", "busy market street", "misty forest", "desert at dusk", "small apartment kitchen", "rainy city at night", "coastal cliffs", "abandoned greenhouse"] },
];
const RATIOS = ["1:1", "4:5", "2:3", "9:16", "3:2", "4:3", "16:9", "21:9"].map((value) => ({ value, label: { "1:1": "1:1 square", "4:5": "4:5 feed post", "2:3": "2:3 poster", "9:16": "9:16 phone screen", "3:2": "3:2 camera photo", "4:3": "4:3", "16:9": "16:9 widescreen", "21:9": "21:9 cinema" }[value] ?? value }));

const START: MidjourneyOptions = { subject: "An old lighthouse keeper reading by a round window", modifiers: ["oil painting", "candlelight"], version: "9", ratio: "3:2", stylize: 100, chaos: 0, weird: 0, quality: "1", tile: "", raw: false, hd: false, thinking: false, draft: false, exclude: "", discord: false };

function Range({ label, hint, id, value, max, step, onChange }: { label: string; hint: string; id: string; value: number; max: number; step: number; onChange: (value: number) => void }) {
	return (
		<div>
			<div className="flex items-baseline justify-between gap-2 text-sm text-(--color-text-primary)">
				<span>{label}</span>
				<span className="tabular-nums">{value}</span>
			</div>
			<Slider id={id} aria-label={label} value={[value]} min={0} max={max} step={step} onValueChange={([next]) => onChange(next)} />
			<p className="mt-1 text-xs text-(--color-text-secondary)">{hint}</p>
		</div>
	);
}

export default function MidjourneyPromptBuilder() {
	const [options, setOptions] = useState(START);
	const set = (change: Partial<MidjourneyOptions>) => setOptions((current) => ({ ...current, ...change }));
	const can = supports(options.version);

	const result = useMemo(() => {
		try {
			return { ...buildMidjourney(options), error: "" };
		} catch (error) {
			return { prompt: "", notes: [], error: (error as Error).message };
		}
	}, [options]);

	const pick = (list: string[], value: string) => set({ modifiers: MODIFIERS.flatMap((group) => (group.options === list ? [value] : [options.modifiers.find((entry) => group.options.includes(entry)) ?? ""])).filter(Boolean) });

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="What is in the picture" hint="Who or what, doing what, where. One or two plain sentences.">
					<Textarea rows={3} value={options.subject} onChange={(event) => set({ subject: event.target.value })} />
				</ToolField>
				<div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{MODIFIERS.map((group) => (
						<SelectField key={group.label} label={group.label} value={options.modifiers.find((entry) => group.options.includes(entry)) ?? ""} onChange={(value) => pick(group.options, value)} options={[{ value: "", label: "Not stated" }, ...group.options.map((value) => ({ value, label: value }))]} />
					))}
				</div>
				<ToolField label="Leave out" hint="Separate with commas. Written after --no." placeholder="people, text" className="mt-4" value={options.exclude} onChange={(event) => set({ exclude: event.target.value })} />
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle>Settings</ToolSectionTitle>
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Version" value={options.version} onChange={(version: Version) => set({ version })} options={VERSIONS.map(({ value, label }) => ({ value, label }))} />
					{can.parameters && <SelectField label="Aspect ratio" value={options.ratio} onChange={(ratio) => set({ ratio })} options={RATIOS} />}
				</div>
				{can.parameters ? (
					<>
						<div className="mt-4 grid gap-4 sm:grid-cols-2">
							<Range id="stylize" label="Stylize" hint="100 is the default. Lower follows the words, higher adds Midjourney's own taste." value={options.stylize} max={1000} step={10} onChange={(stylize) => set({ stylize })} />
							<Range id="chaos" label="Chaos" hint="How much the four pictures differ from each other." value={options.chaos} max={100} step={1} onChange={(chaos) => set({ chaos })} />
							{can.weird && <Range id="weird" label="Weird" hint="0 to 3000. Unusual, less predictable pictures." value={options.weird} max={3000} step={50} onChange={(weird) => set({ weird })} />}
							<div className="space-y-4">
								<SelectField label="Seamless tile" value={options.tile && !can.oneWayTile ? "--tile" : options.tile} onChange={(tile) => set({ tile })} options={[{ value: "", label: "Off" }, { value: "--tile", label: "Repeats in both directions" }, ...(can.oneWayTile ? ([{ value: "--tile x", label: "Repeats along x only" }, { value: "--tile y", label: "Repeats along y only" }] as const) : [])]} />
								{can.quality && <SelectField label="Quality" value={options.quality} onChange={(quality) => set({ quality })} options={[{ value: "1", label: "1 (default)" }, { value: "2", label: "2" }, { value: "4", label: "4" }]} />}
							</div>
						</div>
						<div className="mt-4 space-y-3">
							<SwitchRow id="mj-raw" label="Raw" hint="Less of Midjourney's own styling (--raw)." checked={options.raw} onChange={(raw) => set({ raw })} />
							{can.hd && <SwitchRow id="mj-hd" label="HD" hint="2048 px pictures, at a higher GPU cost (--hd)." checked={options.hd} onChange={(hd) => set({ hd })} />}
							{can.thinking && <SwitchRow id="mj-thinking" label="Thinking" hint="V9 plans the picture first (--thinking)." checked={options.thinking} onChange={(thinking) => set({ thinking })} />}
							{can.draft && <SwitchRow id="mj-draft" label="Draft" hint="Quick, rough pictures for trying ideas (--draft)." checked={options.draft} onChange={(draft) => set({ draft })} />}
							<SwitchRow id="mj-discord" label="For Discord" hint="Puts /imagine prompt: in front. The website does not need it." checked={options.discord} onChange={(discord) => set({ discord })} />
						</div>
					</>
				) : (
					<p className="mt-3 text-sm text-(--color-text-secondary)">Plain words for generators that do not read Midjourney&apos;s parameters. Set the shape of the picture in the generator itself.</p>
				)}
			</ToolPanel>

			{result.error ? (
				<ErrorNote>{result.error}</ErrorNote>
			) : (
				<ToolPanel>
					<ResultHeader title="Prompt">
						<CopyButton text={result.prompt} label="Copy prompt" />
						<Button variant="ghost" size="sm" onClick={() => setOptions(START)}>
							Reset
						</Button>
					</ResultHeader>
					<pre className={`mt-3 ${PRE_CLASS}`}>{result.prompt || "Describe the picture first."}</pre>
					<NoteList notes={result.notes} className="mt-3" />
				</ToolPanel>
			)}
		</ToolShell>
	);
}

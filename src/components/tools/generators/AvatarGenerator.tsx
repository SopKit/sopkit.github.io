"use client";

import { Download, FolderArchive, Shuffle } from "lucide-react";
import { useMemo, useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { trackToolAction } from "@/lib/analytics";
import { type AvatarLook, type AvatarShape, avatarSvg, colorOf } from "@/lib/image/identicon";
import { saveBlob } from "@/lib/image/print-render";
import ChoiceField from "../video/ChoiceField";

const TOOL_ID = "avatar-generator";
const MAX_NAMES = 200;
const SHOWN = 24;
const SHAPES = [
	["circle", "Circle"],
	["rounded", "Rounded square"],
	["square", "Square"],
] as const;
const SIZES = ["64", "128", "256", "512", "1024"].map((size) => [size, `${size} × ${size} px`] as const);

const uriOf = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
const fileName = (name: string) => `avatar-${name.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40) || "name"}`;

async function toPng(svg: string, size: number): Promise<Blob> {
	const image = new Image();
	image.src = uriOf(svg);
	await image.decode();
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	canvas.getContext("2d")?.drawImage(image, 0, 0, size, size);
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("The browser could not save the picture.");
	return blob;
}

export default function AvatarGenerator() {
	const [text, setText] = useState("Asha Verma");
	const [look, setLook] = useState<AvatarLook>({ kind: "pattern", shape: "circle", color: "" });
	const [size, setSize] = useState("512");
	const [error, setError] = useState("");
	const [working, setWorking] = useState(false);

	const names = useMemo(() => [...new Set(text.split("\n").map((line) => line.trim()).filter(Boolean))], [text]);
	const used = names.slice(0, MAX_NAMES);
	const [first] = used;

	const run = async (job: () => Promise<void>) => {
		setWorking(true);
		setError("");
		try {
			await job();
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
		setWorking(false);
	};

	const saveOne = (kind: "png" | "svg") =>
		run(async () => {
			const svg = avatarSvg(first, look, Number(size));
			saveBlob(kind === "svg" ? new Blob([svg], { type: "image/svg+xml" }) : await toPng(svg, Number(size)), `${fileName(first)}.${kind}`);
			trackToolAction(TOOL_ID, "download", { format: kind });
		});

	const saveAll = () =>
		run(async () => {
			const { makeZip } = await import("@/lib/files/zip-write");
			const files: { path: string; file: Blob }[] = [];
			for (const [index, name] of used.entries()) {
				files.push({ path: `${String(index + 1).padStart(3, "0")}-${fileName(name)}.png`, file: await toPng(avatarSvg(name, look, Number(size)), Number(size)) });
			}
			saveBlob(await makeZip(files), "avatars.zip");
			trackToolAction(TOOL_ID, "download", { format: "zip" });
		});

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Avatar" />
						<ToolPreviewFrame className="sopkit-checker flex min-h-64 flex-wrap items-center justify-center gap-4 p-5">
							{used.length === 0 && <p className="rounded-(--radius-element) bg-(--color-background-card) px-3 py-2 text-sm">Type a name to see its avatar.</p>}
							{used.slice(0, SHOWN).map((name) => (
								<figure key={name} className="w-20 text-center first:last:w-48">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img src={uriOf(avatarSvg(name, look, 192))} alt={`Avatar for ${name}`} className="h-auto w-full" />
									<figcaption className="mt-1 truncate rounded-(--radius-element) bg-(--color-background-card) px-1 text-xs">{name}</figcaption>
								</figure>
							))}
						</ToolPreviewFrame>
						{used.length > SHOWN && <p className="text-xs text-(--color-text-secondary)">{`First ${SHOWN} of ${used.length} shown. The ZIP has all of them.`}</p>}
						{names.length > MAX_NAMES && <p role="alert" className="text-sm text-destructive">{`Only the first ${MAX_NAMES} names are used.`}</p>}
						{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
						<div className="flex flex-wrap gap-2">
							{used.length > 1 ? (
								<Button type="button" disabled={working} onClick={() => void saveAll()}>
									<FolderArchive aria-hidden="true" className="h-4 w-4" />
									{`Download ${used.length} PNGs (ZIP)`}
								</Button>
							) : (
								<>
									<Button type="button" disabled={!first || working} onClick={() => void saveOne("png")}>
										<Download aria-hidden="true" className="h-4 w-4" />
										Download PNG
									</Button>
									<Button type="button" variant="outline" disabled={!first || working} onClick={() => void saveOne("svg")}>
										<Download aria-hidden="true" className="h-4 w-4" />
										Download SVG
									</Button>
								</>
							)}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolModeTabs
							ariaLabel="Kind of avatar"
							value={look.kind}
							onChange={(kind) => setLook({ ...look, kind: kind as AvatarLook["kind"] })}
							tabs={[
								{ value: "pattern", label: "Pattern" },
								{ value: "initials", label: "Initials" },
							]}
						/>
						<ToolField label="Name, email or ID" htmlFor="avatar-names" hint="One per line makes a whole set. The same text always gives the same avatar.">
							<Textarea id="avatar-names" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
						</ToolField>
						<Button type="button" size="sm" variant="outline" onClick={() => setText(crypto.getRandomValues(new Uint32Array(1))[0].toString(36))}>
							<Shuffle aria-hidden="true" className="h-4 w-4" />
							Random
						</Button>
						<ChoiceField id="avatar-shape" label="Shape" value={look.shape} onChange={(shape) => setLook({ ...look, shape: shape as AvatarShape })} options={SHAPES} />
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="avatar-auto">Colour from the name</Label>
							<Switch id="avatar-auto" checked={!look.color} onCheckedChange={(auto) => setLook({ ...look, color: auto ? "" : colorOf(first ?? "") })} />
						</div>
						{look.color && (
							<ToolField label="Colour" htmlFor="avatar-color">
								<Input id="avatar-color" type="color" value={look.color} onChange={(event) => setLook({ ...look, color: event.target.value })} className="h-11 w-20 cursor-pointer p-1" />
							</ToolField>
						)}
						<ChoiceField id="avatar-size" label="PNG size" value={size} onChange={setSize} options={SIZES} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

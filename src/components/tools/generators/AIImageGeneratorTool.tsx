"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Sparkles, X } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { PICTURE_SHAPES, PICTURE_STYLES, pictureExtension, pictureUrl, readRefusal, sentPrompt, WAIT_SECONDS, type PictureRequest, type PictureShape, type PictureStyle } from "@/lib/image/pollinations";
import { AreaRow, ChoiceRow, TextRow } from "./writer-kit";

const EXAMPLES = ["A red wooden boat on a calm lake at sunrise", "A bakery window in the rain, warm light inside", "A hedgehog reading a newspaper in an armchair", "A paper city seen from above"];
const MAX_PROMPT = 800;

interface Picture {
	url: string;
	type: string;
	width: number;
	height: number;
	request: PictureRequest;
}

const randomSeed = () => Math.floor(Math.random() * 1_000_000);

export default function AIImageGeneratorTool() {
	const [prompt, setPrompt] = useState("");
	const [style, setStyle] = useState<PictureStyle>("photo");
	const [shape, setShape] = useState<PictureShape>("square");
	const [seed, setSeed] = useState("");
	const [pictures, setPictures] = useState<Picture[]>([]);
	const [shown, setShown] = useState(0);
	const [error, setError] = useState("");
	const [isWorking, setIsWorking] = useState(false);
	const [elapsed, setElapsed] = useState(0);
	const [wait, setWait] = useState(0);
	const request = useRef<AbortController | null>(null);
	const urls = useRef<string[]>([]);

	useEffect(
		() => () => {
			request.current?.abort();
			for (const url of urls.current) URL.revokeObjectURL(url);
		},
		[],
	);
	useEffect(() => {
		if (!isWorking && wait <= 0) return;
		const timer = setInterval(() => {
			if (isWorking) setElapsed((n) => n + 1);
			setWait((n) => Math.max(0, n - 1));
		}, 1000);
		return () => clearInterval(timer);
	}, [isWorking, wait]);

	const generate = async () => {
		const controller = new AbortController();
		request.current = controller;
		const details: PictureRequest = { prompt: prompt.trim(), style, shape, seed: seed ? Number(seed) : randomSeed() };
		setError("");
		setElapsed(0);
		setIsWorking(true);
		try {
			const response = await fetch(pictureUrl(details), { signal: controller.signal, referrerPolicy: "no-referrer" });
			if (!response.ok) {
				const refusal = readRefusal(response.status, await response.text(), response.headers.get("retry-after"));
				setWait(refusal.wait);
				setError(refusal.message);
				return;
			}
			const blob = await response.blob();
			const url = URL.createObjectURL(blob);
			urls.current.push(url);
			const image = new Image();
			image.src = url;
			try {
				await image.decode();
			} catch {
				setError("Pollinations answered with something that is not a picture. Try again in a minute.");
				return;
			}
			setPictures((list) => [{ url, type: blob.type, width: image.naturalWidth, height: image.naturalHeight, request: details }, ...list]);
			setShown(0);
			setWait(WAIT_SECONDS);
		} catch {
			if (!controller.signal.aborted) setError("Pollinations could not be reached. Check your connection, and check that no blocker stops image.pollinations.ai.");
		} finally {
			setIsWorking(false);
		}
	};

	const picture = pictures[shown];
	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Describe the picture" />
						<AreaRow label="Your words" value={prompt} onChange={(value) => setPrompt(value.slice(0, MAX_PROMPT))} placeholder={EXAMPLES[0]} hint={`Name the subject, the place and the light. ${prompt.length} of ${MAX_PROMPT} characters`} />
						<div className="flex flex-wrap gap-2">
							{EXAMPLES.map((example) => (
								<Button key={example} type="button" variant="outline" size="sm" className="h-auto whitespace-normal text-left" onClick={() => setPrompt(example)}>
									{example}
								</Button>
							))}
						</div>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow label="Style" value={style} onChange={(next) => setStyle(next)} options={PICTURE_STYLES} />
							<ChoiceRow label="Shape and size" value={shape} onChange={(next) => setShape(next)} options={PICTURE_SHAPES} />
							<TextRow label="Seed (optional)" value={seed} onChange={(value) => setSeed(value.replace(/\D/g, "").slice(0, 9))} inputMode="numeric" hint="The same words, shape and seed give the same picture" />
						</div>
						<p className="text-sm text-(--color-text-primary)">
							<span className="font-medium">This tool uses an outside service.</span> Pressing the button sends your words to Pollinations (image.pollinations.ai), which draws the picture on its own servers. Do not type names, addresses or anything private.
						</p>
						{prompt.trim() && <p className="text-xs break-words text-(--color-text-secondary)">Will be sent: {sentPrompt({ prompt, style })}</p>}
						<div className="flex flex-wrap items-center gap-2">
							<Button type="button" onClick={() => void generate()} disabled={!prompt.trim() || isWorking || wait > 0}>
								{isWorking ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
								{isWorking ? `Drawing, ${elapsed} s` : wait > 0 ? `Next picture in ${wait} s` : "Make the picture"}
							</Button>
							{isWorking && (
								<Button type="button" variant="ghost" onClick={() => request.current?.abort()}>
									<X className="h-4 w-4" aria-hidden="true" />
									Cancel
								</Button>
							)}
						</div>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Your picture" />
						{picture ? (
							<>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={picture.url} alt={`AI picture: ${picture.request.prompt}`} className="w-full rounded-xl" />
								<p role="status" className="text-sm text-(--color-text-primary)">
									{picture.width} by {picture.height} pixels, seed {picture.request.seed}
								</p>
								<div className="flex flex-wrap gap-2">
									<Button asChild size="sm">
										<a href={picture.url} download={`picture-${picture.request.seed}.${pictureExtension(picture.type)}`}>
											<Download className="h-4 w-4" aria-hidden="true" />
											Save the file
										</a>
									</Button>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => {
											setPrompt(picture.request.prompt);
											setStyle(picture.request.style);
											setShape(picture.request.shape);
											setSeed(String(picture.request.seed));
										}}
									>
										Use these settings again
									</Button>
								</div>
							</>
						) : (
							<p className="text-sm text-(--color-text-secondary)">Nothing drawn yet. A picture took 2 to 6 seconds when we tried it.</p>
						)}
						{pictures.length > 1 && (
							<div className="grid grid-cols-4 gap-2">
								{pictures.map((item, index) => (
									<button key={item.url} type="button" aria-label={`Show picture ${pictures.length - index}`} aria-pressed={index === shown} onClick={() => setShown(index)} className="cursor-pointer overflow-hidden rounded-xl border border-(--color-border) aria-pressed:border-(--color-accent)">
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img src={item.url} alt="" className="aspect-square w-full object-cover" />
									</button>
								))}
							</div>
						)}
						<ul className="list-disc space-y-1 pl-5 text-xs text-(--color-text-secondary)">
							<li>One free picture every {WAIT_SECONDS} seconds for each network. That limit is set by Pollinations.</li>
							<li>Pollinations prints its name in the bottom right corner.</li>
							<li>Pictures are lost when you close the page, so save the ones you want.</li>
						</ul>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

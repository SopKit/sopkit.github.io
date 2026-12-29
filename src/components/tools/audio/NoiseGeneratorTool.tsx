"use client";

import { Download, Play, Square } from "lucide-react";
import { useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { encodeWavPcm16 } from "@/lib/audio/joiner-utils";
import { type NoiseColor, noiseLoop, repeatLoop, sliderGain } from "@/lib/audio/noise";
import { TIMER_CHOICES, formatRemaining, saveFile, useSteadySound } from "./useSteadySound";

const COLORS: { value: NoiseColor; label: string; about: string }[] = [
	{ value: "white", label: "White", about: "Equal power at every frequency. A bright hiss, like an untuned radio." },
	{ value: "pink", label: "Pink", about: "3 dB less per octave. Softer than white, like steady rain." },
	{ value: "brown", label: "Brown", about: "6 dB less per octave. A deep rumble, like a distant waterfall." },
];
const LOOP_SECONDS = 30;
const RATE = 44100;
const LENGTHS = [
	{ value: "30", label: "30 seconds" },
	{ value: "60", label: "1 minute" },
	{ value: "300", label: "5 minutes" },
	{ value: "600", label: "10 minutes" },
];

export default function NoiseGeneratorTool() {
	const [color, setColor] = useState<NoiseColor>("white");
	const [volume, setVolume] = useState(30);
	const [minutes, setMinutes] = useState(0);
	const [length, setLength] = useState("60");
	const { playing, error, remaining, start, stop, session } = useSteadySound(sliderGain(volume), minutes);

	const play = (choice: NoiseColor) =>
		start((context, out) => {
			const buffer = context.createBuffer(2, Math.round(context.sampleRate * LOOP_SECONDS), context.sampleRate);
			buffer.copyToChannel(noiseLoop(choice, context.sampleRate, LOOP_SECONDS), 0);
			buffer.copyToChannel(noiseLoop(choice, context.sampleRate, LOOP_SECONDS), 1);
			const source = context.createBufferSource();
			source.buffer = buffer;
			source.loop = true;
			source.connect(out);
			return [source];
		});

	const choose = (choice: NoiseColor) => {
		setColor(choice);
		if (session.current) void play(choice);
	};

	const save = () => {
		const seconds = Number(length);
		const samples = repeatLoop(noiseLoop(color, RATE, LOOP_SECONDS), seconds * RATE, sliderGain(volume), RATE * 0.02);
		saveFile(encodeWavPcm16([samples], RATE), `${color}-noise-${seconds}s.wav`);
	};

	const about = COLORS.find((item) => item.value === color)?.about;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Noise" />
						<ToolModeTabs ariaLabel="Noise colour" tabs={COLORS} value={color} onChange={(value) => choose(value as NoiseColor)} />
						<p className="text-sm text-(--color-text-secondary)">{about}</p>
						<div className="space-y-2">
							<p className="text-sm font-medium text-(--color-text-primary)">Volume: {volume}%</p>
							<Slider aria-label="Volume" min={0} max={100} step={1} value={[volume]} onValueChange={([value]) => setVolume(value)} />
							<p className="text-xs text-(--color-text-secondary)">
								Start low, above all with earphones, and raise it until it just covers the sound you want to hide.
							</p>
						</div>
						<ToolField label="Stop after" htmlFor="noise-timer">
							<Select value={String(minutes)} onValueChange={(value) => setMinutes(Number(value))}>
								<SelectTrigger id="noise-timer" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{TIMER_CHOICES.map((value) => (
										<SelectItem key={value} value={String(value)}>
											{value ? `${value} minutes` : "Keep playing"}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<Button type="button" size="lg" className="w-full" onClick={() => (playing ? stop() : void play(color))}>
							{playing ? <Square aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
							{playing ? "Stop" : `Play ${color} noise`}
						</Button>
						<p role="status" className="min-h-5 text-center text-sm text-(--color-text-secondary)">
							{playing ? (remaining === null ? "Playing until you stop it" : `Stops in ${formatRemaining(remaining)}`) : ""}
						</p>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Save as a file" subtitle="A mono WAV at the volume set here. Use it offline or in a player that can repeat a track." />
						<ToolField label="Length" htmlFor="noise-length" hint={`About ${((Number(length) * RATE * 2) / 1e6).toFixed(1)} MB`}>
							<Select value={length} onValueChange={setLength}>
								<SelectTrigger id="noise-length" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{LENGTHS.map((item) => (
										<SelectItem key={item.value} value={item.value}>
											{item.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<Button type="button" variant="outline" onClick={save}>
							<Download aria-hidden="true" className="h-4 w-4" />
							Save WAV
						</Button>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

"use client";

import { Download, Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { BEAT_MAX, BEAT_MIN, BINAURAL_LEVEL, CARRIER_MAX, CARRIER_MIN, earFrequencies, renderBinaural } from "@/lib/audio/binaural";
import { encodeWavPcm16 } from "@/lib/audio/joiner-utils";
import { sliderGain } from "@/lib/audio/noise";
import { cn } from "@/lib/utils";
import { TIMER_CHOICES, formatRemaining, saveFile, useSteadySound } from "./useSteadySound";

const RATE = 44100;
const LENGTHS = [
	{ value: "60", label: "1 minute" },
	{ value: "300", label: "5 minutes" },
	{ value: "600", label: "10 minutes" },
];

const inRange = (text: string, min: number, max: number) => {
	const value = Number(text);
	return text.trim() && value >= min && value <= max ? Math.round(value * 10) / 10 : null;
};

export default function BinauralBeatsTool() {
	const [carrierText, setCarrierText] = useState("200");
	const [beatText, setBeatText] = useState("10");
	const [settings, setSettings] = useState({ carrier: 200, beat: 10 });
	const [volume, setVolume] = useState(30);
	const [minutes, setMinutes] = useState(0);
	const [length, setLength] = useState("60");
	const { playing, error, remaining, start, stop } = useSteadySound(sliderGain(volume), minutes);
	const voices = useRef<{ context: AudioContext; left: OscillatorNode; right: OscillatorNode } | null>(null);

	const ears = earFrequencies(settings.carrier, settings.beat);
	const carrierBad = inRange(carrierText, CARRIER_MIN, CARRIER_MAX) === null;
	const beatBad = inRange(beatText, BEAT_MIN, BEAT_MAX) === null;

	const typeCarrier = (text: string) => {
		setCarrierText(text);
		const carrier = inRange(text, CARRIER_MIN, CARRIER_MAX);
		if (carrier !== null) setSettings((current) => ({ ...current, carrier }));
	};
	const typeBeat = (text: string) => {
		setBeatText(text);
		const beat = inRange(text, BEAT_MIN, BEAT_MAX);
		if (beat !== null) setSettings((current) => ({ ...current, beat }));
	};

	useEffect(() => {
		const current = voices.current;
		if (!playing || !current) return;
		const next = earFrequencies(settings.carrier, settings.beat);
		current.left.frequency.setTargetAtTime(next.left, current.context.currentTime, 0.03);
		current.right.frequency.setTargetAtTime(next.right, current.context.currentTime, 0.03);
	}, [settings, playing]);

	const play = () =>
		start((context, out) => {
			const merger = context.createChannelMerger(2);
			const level = context.createGain();
			level.gain.value = BINAURAL_LEVEL;
			merger.connect(level).connect(out);
			const [left, right] = [ears.left, ears.right].map((hz, ear) => {
				const voice = context.createOscillator();
				voice.frequency.value = hz;
				voice.connect(merger, 0, ear);
				return voice;
			});
			voices.current = { context, left, right };
			return [left, right];
		});

	const save = () => {
		const channels = renderBinaural(settings.carrier, settings.beat, Number(length), RATE, sliderGain(volume));
		saveFile(encodeWavPcm16(channels, RATE), `binaural-${settings.carrier}hz-${settings.beat}hz.wav`);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Two tones" subtitle="Use stereo headphones. On speakers both ears hear both tones." />
						<div className="grid grid-cols-2 gap-3 text-center">
							{(["left", "right"] as const).map((ear) => (
								<div key={ear} className={cn("border border-(--color-border) bg-(--color-background-muted) p-3", DS.radius.lg)}>
									<p className="text-xs text-(--color-text-secondary)">{ear === "left" ? "Left ear" : "Right ear"}</p>
									<p data-testid={ear} className="text-xl font-bold tabular-nums text-(--color-text-primary) sm:text-2xl">
										{ears[ear]} Hz
									</p>
								</div>
							))}
						</div>
						<ToolField
							label="Tone (Hz)"
							type="number"
							inputMode="decimal"
							min={CARRIER_MIN}
							max={CARRIER_MAX}
							step={1}
							value={carrierText}
							onChange={(event) => typeCarrier(event.target.value)}
							error={carrierBad ? `Enter ${CARRIER_MIN} to ${CARRIER_MAX} Hz. Still using ${settings.carrier} Hz.` : undefined}
						/>
						<Slider aria-label="Tone in hertz" min={CARRIER_MIN} max={CARRIER_MAX} step={1} value={[settings.carrier]} onValueChange={([value]) => typeCarrier(String(value))} />
						<ToolField
							label="Beat (Hz)"
							type="number"
							inputMode="decimal"
							min={BEAT_MIN}
							max={BEAT_MAX}
							step={0.1}
							value={beatText}
							onChange={(event) => typeBeat(event.target.value)}
							error={beatBad ? `Enter ${BEAT_MIN} to ${BEAT_MAX} Hz. Still using ${settings.beat} Hz.` : undefined}
							hint={settings.beat > 30 ? "Above about 30 Hz most people hear two separate tones instead of a beat." : "The difference between the two ears."}
						/>
						<Slider aria-label="Beat in hertz" min={BEAT_MIN} max={BEAT_MAX} step={0.1} value={[settings.beat]} onValueChange={([value]) => typeBeat(String(Math.round(value * 10) / 10))} />
						<div className="space-y-2">
							<p className="text-sm font-medium text-(--color-text-primary)">Volume: {volume}%</p>
							<Slider aria-label="Volume" min={0} max={100} step={1} value={[volume]} onValueChange={([value]) => setVolume(value)} />
							<p className="text-xs text-(--color-text-secondary)">Pure tones sound quieter than they are. Set the volume low before you put headphones on.</p>
						</div>
						<Button type="button" size="lg" className="w-full" onClick={() => (playing ? stop() : void play())}>
							{playing ? <Square aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
							{playing ? "Stop" : "Play"}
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
						<ToolSectionTitle title="Timer" />
						<ToolField label="Stop after" htmlFor="binaural-timer">
							<Select value={String(minutes)} onValueChange={(value) => setMinutes(Number(value))}>
								<SelectTrigger id="binaural-timer" className="w-full">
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
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Save as a file" subtitle="A stereo WAV that repeats without a click." />
						<ToolField label="Length" htmlFor="binaural-length" hint={`About ${((Number(length) * RATE * 4) / 1e6).toFixed(1)} MB`}>
							<Select value={length} onValueChange={setLength}>
								<SelectTrigger id="binaural-length" className="w-full">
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

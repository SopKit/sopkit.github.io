"use client";

import { Download, Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import ChoiceField from "@/components/tools/video/ChoiceField";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { encodeWavPcm16 } from "@/lib/audio/joiner-utils";
import { sliderGain } from "@/lib/audio/noise";
import { TONE_MAX, TONE_MIN, TONE_PEAK, type ToneShape, describeTone, fromSlider, renderTone, toSlider } from "@/lib/audio/tone";
import { cn } from "@/lib/utils";
import { TIMER_CHOICES, formatRemaining, saveFile, useSteadySound } from "./useSteadySound";

const SHAPES = [["sine", "Sine, one pure frequency"], ["square", "Square"], ["triangle", "Triangle"], ["sawtooth", "Sawtooth"]] as const;
const SIDES = [["both", "Left and right"], ["left", "Left only"], ["right", "Right only"]] as const;
const QUICK = [100, 250, 440, 1000, 4000, 10000];

export default function ToneGeneratorTool() {
	const [text, setText] = useState("440");
	const [hz, setHz] = useState(440);
	const [shape, setShape] = useState<ToneShape>("sine");
	const [side, setSide] = useState("both");
	const [volume, setVolume] = useState(30);
	const [minutes, setMinutes] = useState(0);
	const [length, setLength] = useState("10");
	const [saving, setSaving] = useState(false);
	const [saveError, setSaveError] = useState("");
	const { playing, error, remaining, start, stop } = useSteadySound(sliderGain(volume), minutes);
	const voice = useRef<{ tone: OscillatorNode; pan: StereoPannerNode; context: AudioContext } | null>(null);

	const typed = Number(text);
	const bad = !text.trim() || !(typed >= TONE_MIN && typed <= TONE_MAX);
	const choose = (value: string) => {
		setText(value);
		const next = Number(value);
		if (value.trim() && next >= TONE_MIN && next <= TONE_MAX) setHz(next);
	};
	const seconds = Number(length);
	const lengthBad = !length.trim() || !(seconds >= 0.1 && seconds <= 600);

	useEffect(() => {
		const current = voice.current;
		if (!playing || !current) return;
		current.tone.type = shape;
		current.tone.frequency.setTargetAtTime(hz, current.context.currentTime, 0.01);
		current.pan.pan.setTargetAtTime(side === "left" ? -1 : side === "right" ? 1 : 0, current.context.currentTime, 0.01);
	}, [hz, shape, side, playing]);

	const play = () =>
		start((context, out) => {
			const tone = context.createOscillator(), level = context.createGain(), pan = context.createStereoPanner();
			tone.type = shape;
			tone.frequency.value = hz;
			level.gain.value = TONE_PEAK;
			pan.pan.value = side === "left" ? -1 : side === "right" ? 1 : 0;
			tone.connect(level).connect(pan).connect(out);
			voice.current = { tone, pan, context };
			return [tone];
		});

	const save = async () => {
		setSaving(true);
		setSaveError("");
		try {
			const { rate, channels } = await renderTone({ hz, shape, side, seconds, gain: sliderGain(volume) });
			saveFile(encodeWavPcm16(channels, rate), `tone-${hz}hz-${shape}.wav`);
		} catch {
			setSaveError("The file could not be made. Try a shorter length.");
		} finally {
			setSaving(false);
		}
	};

	return (
		<>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Tone" />
						<div className={cn("border border-(--color-border) bg-(--color-background-muted) p-4 text-center", DS.radius.lg)}>
							<p data-testid="hz" className="text-3xl font-bold tabular-nums text-(--color-text-primary)">{hz.toLocaleString("en-US", { maximumFractionDigits: 2 })} Hz</p>
							<p data-testid="note" className="text-sm text-(--color-text-secondary)">{describeTone(hz)}</p>
						</div>
						<ToolField label="Frequency (Hz)" type="number" inputMode="decimal" min={TONE_MIN} max={TONE_MAX} step="any" value={text} onChange={(event) => choose(event.target.value)} error={bad ? `Enter ${TONE_MIN} to ${TONE_MAX.toLocaleString("en-US")} Hz. Still using ${hz} Hz.` : undefined} />
						<Slider aria-label="Frequency, low to high" min={0} max={1000} step={1} value={[toSlider(hz)]} onValueChange={([value]) => choose(String(fromSlider(value)))} />
						<div className="flex flex-wrap gap-2">
							{QUICK.map((value) => (
								<Button key={value} type="button" size="sm" variant="outline" aria-pressed={hz === value} onClick={() => choose(String(value))}>
									{value >= 1000 ? `${value / 1000} kHz` : `${value} Hz`}
								</Button>
							))}
							<Button type="button" size="sm" variant="outline" disabled={hz / 2 < TONE_MIN} onClick={() => choose(String(hz / 2))}>Octave down</Button>
							<Button type="button" size="sm" variant="outline" disabled={hz * 2 > TONE_MAX} onClick={() => choose(String(hz * 2))}>Octave up</Button>
						</div>
						<div className="space-y-2">
							<p className="text-sm font-medium text-(--color-text-primary)">Volume: {volume}%</p>
							<Slider aria-label="Volume" min={0} max={100} step={1} value={[volume]} onValueChange={([value]) => setVolume(value)} />
							<p className="text-xs text-(--color-text-secondary)">Start low. Tones under 100 Hz and over 12,000 Hz can be loud without sounding loud.</p>
						</div>
						<Button type="button" size="lg" className="w-full" onClick={() => (playing ? stop() : void play())}>
							{playing ? <Square aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
							{playing ? "Stop" : "Play"}
						</Button>
						<p role="status" className="min-h-5 text-center text-sm text-(--color-text-secondary)">
							{playing ? (remaining === null ? "Playing until you stop it" : `Stops in ${formatRemaining(remaining)}`) : ""}
						</p>
						{error && <p role="alert" className="text-sm text-(--color-text-error)">{error}</p>}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Sound" />
						<ChoiceField id="tone-shape" label="Waveform" value={shape} onChange={(value) => setShape(value as ToneShape)} options={SHAPES} />
						<ChoiceField id="tone-side" label="Speaker" value={side} onChange={setSide} options={SIDES} />
						<ChoiceField id="tone-timer" label="Stop after" value={String(minutes)} onChange={(value) => setMinutes(Number(value))} options={TIMER_CHOICES.map((value) => [String(value), value ? `${value} minutes` : "Keep playing"] as const)} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Save as a file" />
						<ToolField label="Length (seconds)" type="number" inputMode="decimal" min={0.1} max={600} step="any" value={length} onChange={(event) => setLength(event.target.value)} error={lengthBad ? "Enter 0.1 to 600 seconds." : undefined} hint="WAV, 48,000 Hz, at the volume set here" />
						<Button type="button" variant="outline" disabled={saving || lengthBad} onClick={() => void save()}>
							<Download aria-hidden="true" className="h-4 w-4" />
							Save WAV
						</Button>
						{saveError && <p role="alert" className="text-sm text-(--color-text-error)">{saveError}</p>}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</>
	);
}

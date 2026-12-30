"use client";

import {
	AudioLines,
	Check,
	Download,
	LoaderCircle,
	Pause,
	Play,
	Sparkles,
	Square,
	Trash2,
	Volume2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { LocalModelPicker } from "@/components/tools/shared/LocalModelPicker";
import {
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolPreviewFrame,
	ToolPrivacyNote,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { LOCAL_TTS_MODELS } from "@/features/local-models/catalog";
import { changeRate } from "@/lib/audio/dsp";
import { encodeWavPcm16 } from "@/lib/audio/joiner-utils";
import { type ModelWorker, connectWorker, downloadPercent, modelLoadError } from "@/lib/audio/model-worker";
import { encodeSound } from "@/lib/audio/mp3";
import { type SpeechPiece, joinSpeech, nonLatinShare, splitForSpeech } from "@/lib/audio/speech";
import type { LocalModelStatus } from "@/components/tools/shared/LocalModelPicker";

type Mode = "local" | "system";

interface VoiceOption {
	id: string;
	name: string;
	tone: string;
}

type Spoken = { samples: Float32Array; rate: number };

const SAMPLE_SCRIPT =
	"Somewhere between the first cup of coffee and the first light of morning, a good idea finds its voice.";

const MAX_CHARACTERS = 4096;

/** Characters per piece for Kokoro. It drops everything after about 30 seconds of speech, so a long script goes in pieces. */
const KOKORO_PIECE = 250;

/** The English voices of Kokoro 82M v1.0. The best-rated ones of each group in the model card come first. */
const KOKORO_VOICES: VoiceOption[] = [
	["af_heart", "af_bella", "af_nicole", "af_aoede", "af_kore", "af_sarah", "af_alloy", "af_nova", "af_sky", "af_jessica", "af_river"].map((id) => ({ id, tone: "American, female" })),
	["am_fenrir", "am_michael", "am_puck", "am_echo", "am_eric", "am_liam", "am_onyx", "am_santa", "am_adam"].map((id) => ({ id, tone: "American, male" })),
	["bf_emma", "bf_isabella", "bf_alice", "bf_lily"].map((id) => ({ id, tone: "British, female" })),
	["bm_fable", "bm_george", "bm_lewis", "bm_daniel"].map((id) => ({ id, tone: "British, male" })),
].flat().map(({ id, tone }) => ({ id, tone, name: id.charAt(3).toUpperCase() + id.slice(4) }));

const FEATURED_VOICES = ["af_heart", "am_fenrir", "bf_emma", "bm_george"].map((id) => KOKORO_VOICES.find((voice) => voice.id === id)!);

function clock(seconds: number): string {
	return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

/** Best first guess: the default voice when it speaks the language of the browser, else any voice that does. */
function firstVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
	const language = navigator.language.slice(0, 2).toLowerCase();
	const speaksIt = voices.filter((voice) => voice.lang.toLowerCase().startsWith(language));
	return speaksIt.find((voice) => voice.default) ?? speaksIt[0] ?? voices.find((voice) => voice.default) ?? voices[0];
}

export default function TextToSpeechTool() {
	const [mode, setMode] = useState<Mode>("local");
	const [text, setText] = useState(SAMPLE_SCRIPT);
	const [speed, setSpeed] = useState([1]);
	const [pitch, setPitch] = useState([1]);
	const [voiceId, setVoiceId] = useState("af_heart");
	const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);
	const [systemVoiceId, setSystemVoiceId] = useState("");
	const [modelKey, setModelKey] = useState(LOCAL_TTS_MODELS[0].key);
	const [readyModelKey, setReadyModelKey] = useState("");
	const [modelLoading, setModelLoading] = useState(false);
	const [modelProgress, setModelProgress] = useState<number | null>(null);
	const [modelError, setModelError] = useState("");
	const [generating, setGenerating] = useState<{ done: number; total: number; seconds: number } | null>(null);
	const [isStopping, setIsStopping] = useState(false);
	const [reading, setReading] = useState<{ at: number; total: number; paused: boolean } | null>(null);
	const [spoken, setSpoken] = useState<Spoken | null>(null);
	const [audioUrl, setAudioUrl] = useState("");
	const [audioLabel, setAudioLabel] = useState("");
	const [isMakingMp3, setIsMakingMp3] = useState(false);
	const [generatedSettings, setGeneratedSettings] = useState("");
	const [error, setError] = useState("");
	const workerRef = useRef<ModelWorker | null>(null);
	const stopRef = useRef(false);
	const queueRef = useRef<{ pieces: SpeechPiece[]; at: number }>({ pieces: [], at: 0 });
	/** Voice settings for the next piece, so a change while reading is heard after the current one. */
	const systemSettingsRef = useRef<{ voice?: SpeechSynthesisVoice; rate: number; pitch: number }>({ rate: 1, pitch: 1 });
	/** Goes up whenever playback is stopped or restarted, so late events of an older sentence are ignored. */
	const readingRunRef = useRef(0);

	const selectedModel = useMemo(
		() => LOCAL_TTS_MODELS.find((model) => model.key === modelKey) ?? LOCAL_TTS_MODELS[0],
		[modelKey],
	);
	const localModelStatus: LocalModelStatus =
		modelLoading ? "loading" : modelError ? "error" : readyModelKey === modelKey ? "ready" : "idle";
	const selectedVoice = KOKORO_VOICES.find((voice) => voice.id === voiceId) ?? KOKORO_VOICES[0];
	const selectedSystemVoice = systemVoices.find((voice) => voice.voiceURI === systemVoiceId);
	const settings = JSON.stringify({ text, voiceId, speed: speed[0], modelKey });
	const isAudioStale = Boolean(audioUrl && generatedSettings !== settings);

	useEffect(() => {
		systemSettingsRef.current = { voice: selectedSystemVoice, rate: speed[0], pitch: pitch[0] };
	}, [selectedSystemVoice, speed, pitch]);

	useEffect(() => {
		if (!("speechSynthesis" in window)) return;
		// Chrome fills the list a moment after the first call and then sends an event. Some browsers never send it.
		const loadVoices = () => {
			const available = window.speechSynthesis.getVoices();
			if (!available.length) return;
			setSystemVoices(available);
			setSystemVoiceId((current) => current || firstVoice(available)?.voiceURI || "");
		};
		loadVoices();
		const retries = [250, 1000, 3000].map((delay) => window.setTimeout(loadVoices, delay));
		window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
		return () => {
			retries.forEach((timer) => window.clearTimeout(timer));
			window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
		};
	}, []);

	useEffect(() => {
		return () => {
			if (audioUrl) URL.revokeObjectURL(audioUrl);
		};
	}, [audioUrl]);

	useEffect(() => {
		return () => {
			stopRef.current = true;
			readingRunRef.current += 1;
			workerRef.current?.close();
			if ("speechSynthesis" in window) window.speechSynthesis.cancel();
		};
	}, []);

	const stopReading = () => {
		readingRunRef.current += 1;
		if ("speechSynthesis" in window) window.speechSynthesis.cancel();
		setReading(null);
	};

	/** Reads the queue one piece at a time. Chrome goes silent after about 15 seconds of one long text with its online voices. */
	const readFrom = (at: number) => {
		const { pieces } = queueRef.current;
		if (at >= pieces.length) {
			setReading(null);
			return;
		}
		const run = readingRunRef.current;
		queueRef.current.at = at;
		setReading({ at, total: pieces.length, paused: false });
		const utterance = new SpeechSynthesisUtterance(pieces[at].text);
		const { voice, rate, pitch: height } = systemSettingsRef.current;
		if (voice) {
			utterance.voice = voice;
			utterance.lang = voice.lang;
		}
		utterance.rate = rate;
		utterance.pitch = height;
		utterance.onend = () => {
			if (run === readingRunRef.current) readFrom(at + 1);
		};
		utterance.onerror = (event) => {
			if (run !== readingRunRef.current || event.error === "canceled" || event.error === "interrupted") return;
			readingRunRef.current += 1;
			setReading(null);
			setError(
				event.error === "network"
					? "This voice is an online service and could not be reached. Check your connection, or choose a voice without “online” in the list."
					: `The voice could not read this script (${event.error}). Try another voice from the list.`,
			);
		};
		window.speechSynthesis.speak(utterance);
	};

	const toggleReading = () => {
		setError("");
		if (reading && !reading.paused) {
			// The browser's own pause ends the speech on Android and can hang in Chrome, so the sentence starts again on Resume.
			readingRunRef.current += 1;
			window.speechSynthesis.cancel();
			setReading({ ...reading, paused: true });
			return;
		}
		if (reading) {
			readFrom(queueRef.current.at);
			return;
		}
		readingRunRef.current += 1;
		window.speechSynthesis.cancel();
		// About ten seconds of speech at the chosen pace.
		queueRef.current = { pieces: splitForSpeech(text, Math.min(250, Math.max(80, Math.round(150 * speed[0])))), at: 0 };
		readFrom(0);
	};

	const loadLocalModel = async () => {
		setModelLoading(true);
		setModelProgress(0);
		setModelError("");
		setError("");
		try {
			if (selectedModel.device === "webgpu") {
				const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu;
				if (!(await gpu?.requestAdapter().catch(() => null))) throw new Error("This browser or graphics card does not offer WebGPU. Choose the compact model instead.");
			}
			workerRef.current?.close();
			setReadyModelKey("");
			const worker = connectWorker(
				new Worker(new URL("../../../lib/audio/kokoro-worker.js", import.meta.url), { type: "module" }),
				(event) => setModelProgress(downloadPercent(event)),
			);
			workerRef.current = worker;
			await worker.ask({ load: { modelId: selectedModel.modelId, dtype: selectedModel.dtype, device: selectedModel.device } });
			setReadyModelKey(modelKey);
			setModelProgress(100);
		} catch (cause) {
			setModelError(modelLoadError(cause));
		} finally {
			setModelLoading(false);
		}
	};

	/** Speaks one piece. A piece full of digits can be too long for the model although it has few characters; then it is halved. */
	const speakPiece = async (worker: ModelWorker, piece: string): Promise<Spoken> => {
		const force = piece.length < 24;
		const result = await worker.ask<Spoken | { tooLong: true }>({ speak: { text: piece, voice: voiceId, speed: speed[0], force } });
		if (!("tooLong" in result)) return result;
		const middle = Math.floor(piece.length / 2);
		const space = piece.indexOf(" ", middle);
		const at = space > 0 && space < piece.length - 1 ? space : middle;
		const first = await speakPiece(worker, piece.slice(0, at));
		const second = await speakPiece(worker, piece.slice(at));
		return { rate: first.rate, samples: joinSpeech([{ samples: first.samples, pause: 0 }, { samples: second.samples, pause: 0 }], first.rate) };
	};

	const generateSpeech = async () => {
		const worker = workerRef.current;
		if (!worker || localModelStatus !== "ready") return;
		if (nonLatinShare(text) > 0.3) {
			setError("These voices read English only. For Hindi and other languages, open “Read aloud now” above and choose a voice of that language.");
			return;
		}
		const pieces = splitForSpeech(text, KOKORO_PIECE);
		if (!/[\p{L}\p{N}]/u.test(text) || !pieces.length) {
			setError("Add some words before generating audio.");
			return;
		}
		setError("");
		setSpoken(null);
		setAudioUrl("");
		setIsStopping(false);
		stopRef.current = false;
		const parts: { samples: Float32Array; pause: number }[] = [];
		let rate = 24000, seconds = 0;
		setGenerating({ done: 0, total: pieces.length, seconds });
		try {
			for (const piece of pieces) {
				const result = await speakPiece(worker, piece.text);
				rate = result.rate;
				parts.push({ samples: result.samples, pause: piece.pause });
				seconds += result.samples.length / rate + piece.pause;
				if (stopRef.current) break;
				setGenerating({ done: parts.length, total: pieces.length, seconds });
			}
			const samples = joinSpeech(parts, rate);
			setSpoken({ samples, rate });
			setAudioLabel(`${selectedVoice.name} · ${clock(samples.length / rate)}${parts.length < pieces.length ? ` · stopped after part ${parts.length} of ${pieces.length}` : ""}`);
			setGeneratedSettings(settings);
			setAudioUrl(URL.createObjectURL(encodeWavPcm16([samples], rate)));
		} catch (cause) {
			setError(`The audio could not be made. ${cause instanceof Error ? cause.message : "Reload the page and try again."}`);
		} finally {
			setGenerating(null);
			setIsStopping(false);
		}
	};

	const downloadMp3 = async () => {
		if (!spoken) return;
		setIsMakingMp3(true);
		setError("");
		try {
			// 48,000 Hz is a rate that every MP3 player handles; the model speaks at 24,000 Hz.
			const sound = await changeRate({ rate: spoken.rate, channels: [spoken.samples] }, 48000);
			const url = URL.createObjectURL(await encodeSound(sound, 96));
			const link = document.createElement("a");
			link.href = url;
			link.download = "sopkit-voiceover.mp3";
			document.body.append(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "The MP3 could not be made. Download the WAV file instead.");
		} finally {
			setIsMakingMp3(false);
		}
	};

	const clearScript = () => {
		setText("");
		setError("");
		setSpoken(null);
		setAudioUrl("");
		stopReading();
	};

	const modeTabs = [
		{ value: "local", label: "Make an audio file" },
		{ value: "system", label: "Read aloud now" },
	];

	return (
		<ToolShell>
			<div className="space-y-2">
				<h2 className="text-xl font-semibold tracking-tight text-(--color-text-primary)">Give your words a voice</h2>
				<p className="max-w-2xl text-sm leading-relaxed text-(--color-text-secondary)">
					Make an MP3 or WAV with an English voice that runs on your device, or let a voice of your phone or computer read the text aloud.
				</p>
			</div>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle>
							<AudioLines aria-hidden="true" className="size-4" />
							Your script
						</ToolSectionTitle>
						<ToolField
							label="Text to read aloud"
							fieldId="tts-script"
							hint="Up to 4,096 characters, about four minutes of speech. An empty line makes a short pause."
						>
							<Textarea
								id="tts-script"
								value={text}
								onChange={(event) => setText(event.target.value)}
								maxLength={MAX_CHARACTERS}
								placeholder="Paste or write the words you want to hear…"
								className="min-h-56 resize-y leading-relaxed"
							/>
						</ToolField>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<p className="text-xs text-(--color-text-secondary)">{text.length.toLocaleString()} / 4,096 characters</p>
							<div className="flex flex-wrap gap-2">
								<Button type="button" variant="ghost" onClick={() => setText(SAMPLE_SCRIPT)}>
									<Sparkles aria-hidden="true" className="size-4" />
									Try a sample
								</Button>
								<Button type="button" variant="ghost" onClick={clearScript} disabled={(!text && !audioUrl) || generating !== null}>
									<Trash2 aria-hidden="true" className="size-4" />
									Clear
								</Button>
							</div>
						</div>
					</ToolPanel>

				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>
							<Volume2 aria-hidden="true" className="size-4" />
							Choose how to speak
						</ToolSectionTitle>
						<ToolModeTabs
							tabs={modeTabs}
							value={mode}
							onChange={(value) => {
								setMode(value as Mode);
								setError("");
								if (value !== "system") stopReading();
							}}
							ariaLabel="What to do with the text"
						/>
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							{mode === "local"
								? "English only. The voice model is downloaded once, then your script stays on this device."
								: "Starts at once and speaks every language that is installed. A browser cannot save these voices as a file."}
						</p>

						{mode === "local" && (
							<LocalModelPicker
								models={LOCAL_TTS_MODELS}
								value={modelKey}
								onChange={(key) => {
									setModelKey(key);
									setModelError("");
								}}
								status={localModelStatus}
								progress={modelProgress}
								error={modelError}
								onLoad={loadLocalModel}
								actionLabel="Download and prepare"
								disabled={generating !== null}
							/>
						)}

						{mode === "system" && (
							<div className="space-y-3">
								{systemVoices.length > 0 ? (
									<ToolField label="Voice" fieldId="tts-system-voice">
										<Select value={systemVoiceId} onValueChange={(value) => { stopReading(); setSystemVoiceId(value); }}>
											<SelectTrigger id="tts-system-voice" className="w-full">
												<SelectValue placeholder="Choose a system voice" />
											</SelectTrigger>
											<SelectContent>
												{systemVoices.map((voice) => (
													<SelectItem key={voice.voiceURI} value={voice.voiceURI}>
														{voice.name} · {voice.lang}{voice.localService ? "" : " · online"}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</ToolField>
								) : (
									<p className="text-sm text-(--color-text-primary)" role="status">
										No voices were found. Windows, macOS and iOS include some. On Android, install “Speech Recognition &amp; Synthesis from Google”. On Linux, install speech-dispatcher with espeak-ng and restart the browser. You can also make an audio file instead.
									</p>
								)}
								{selectedSystemVoice && (
									<ToolPrivacyNote>
										{selectedSystemVoice.localService
											? "This voice is installed on your device, so the text is not sent anywhere."
											: "This voice is an online service of your browser: the text you play is sent to the company that makes the browser."}
									</ToolPrivacyNote>
								)}
							</div>
						)}

						{mode === "local" && (
							<div className="space-y-4">
								<ToolSectionTitle>Voice</ToolSectionTitle>
								<div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose a voice">
									{FEATURED_VOICES.map((voice) => (
										<Button
											key={voice.id}
											type="button"
											variant={voice.id === voiceId ? "secondary" : "outline"}
											aria-pressed={voice.id === voiceId}
											className="h-auto min-h-14 justify-start px-3 py-2 text-left"
											onClick={() => setVoiceId(voice.id)}
										>
											<span className="flex flex-col items-start gap-0.5">
												<span className="flex items-center gap-2 text-sm font-semibold">
													{voice.name}
													{voice.id === voiceId && <Check aria-hidden="true" className="size-3.5" />}
												</span>
												<span className="text-xs font-normal text-(--color-text-secondary)">{voice.tone}</span>
											</span>
										</Button>
									))}
								</div>
								<ToolField label={`All ${KOKORO_VOICES.length} voices`} fieldId="tts-voice-library">
									<Select value={voiceId} onValueChange={setVoiceId}>
										<SelectTrigger id="tts-voice-library" className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{KOKORO_VOICES.map((voice) => (
												<SelectItem key={voice.id} value={voice.id}>
													{voice.name} · {voice.tone}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</ToolField>
							</div>
						)}

						{mode === "local" && (
							<ToolField label={`Speaking pace · ${speed[0].toFixed(1)}×`} fieldId="tts-speed">
								<Slider id="tts-speed" value={speed} onValueChange={setSpeed} min={0.5} max={2} step={0.1} />
							</ToolField>
						)}
						{mode === "system" && (
							<>
								<ToolField label={`Speaking pace · ${speed[0].toFixed(1)}×`} fieldId="tts-system-speed">
									<Slider id="tts-system-speed" value={speed} onValueChange={setSpeed} min={0.5} max={2} step={0.1} />
								</ToolField>
								<ToolField label={`Pitch · ${pitch[0].toFixed(1)}`} fieldId="tts-system-pitch">
									<Slider id="tts-system-pitch" value={pitch} onValueChange={setPitch} min={0} max={2} step={0.1} />
								</ToolField>
							</>
						)}

						<div className="space-y-3 border-t border-(--color-border) pt-4">
							{mode === "system" ? (
								<>
									<div className="flex flex-wrap gap-2">
										<Button type="button" onClick={toggleReading} disabled={!text.trim() || systemVoices.length === 0}>
											{reading && !reading.paused ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
											{!reading ? "Read aloud" : reading.paused ? "Resume" : "Pause"}
										</Button>
										<Button type="button" variant="outline" onClick={stopReading} disabled={!reading}>
											<Square aria-hidden="true" className="size-4" />
											Stop
										</Button>
									</div>
									{reading && (
										<p className="text-xs text-(--color-text-secondary)">
											{reading.paused ? "Paused" : "Reading"} part {reading.at + 1} of {reading.total}.{reading.paused ? " Resume starts this part again." : ""}
										</p>
									)}
								</>
							) : generating ? (
								<div className="space-y-3">
									<Progress value={(generating.done / generating.total) * 100} aria-label="Audio generation progress" />
									<p className="text-xs text-(--color-text-secondary)" role="status">
										{isStopping
											? "Stopping after this part."
											: `Part ${Math.min(generating.done + 1, generating.total)} of ${generating.total}. ${clock(generating.seconds)} of speech is ready.`}
									</p>
									<Button type="button" variant="outline" className="w-full" disabled={isStopping} onClick={() => { stopRef.current = true; setIsStopping(true); }}>
										<Square aria-hidden="true" className="size-4" />
										Stop and keep what is ready
									</Button>
								</div>
							) : (
								<>
									<Button type="button" className="w-full" onClick={generateSpeech} disabled={!text.trim() || localModelStatus !== "ready"}>
										<Play aria-hidden="true" className="size-4" />
										Generate voiceover
									</Button>
									{localModelStatus !== "ready" && <p className="text-xs text-(--color-text-secondary)">Press “Download and prepare” first.</p>}
								</>
							)}
							{error && <p className="text-sm text-destructive" role="alert">{error}</p>}
						</div>
					</ToolPanel>

					{audioUrl && (
						<ToolPanel>
							<ToolSectionTitle>
								<Volume2 aria-hidden="true" className="size-4" />
								Your audio
							</ToolSectionTitle>
							<ToolPreviewFrame className="space-y-3">
								<audio controls src={audioUrl} className="w-full" aria-label="Generated speech audio" />
								{isAudioStale && (
									<p className="text-xs leading-relaxed text-(--color-text-secondary)" role="status">
										The script or voice settings changed after this file was generated. It still plays as the previous version.
									</p>
								)}
								<p className="text-xs text-(--color-text-secondary)">{audioLabel}</p>
								<div className="flex flex-wrap gap-2">
									<Button type="button" variant="outline" onClick={downloadMp3} disabled={isMakingMp3}>
										{isMakingMp3 ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Download aria-hidden="true" className="size-4" />}
										{isMakingMp3 ? "Making MP3…" : "Download MP3"}
									</Button>
									<Button asChild type="button" variant="outline">
										<a href={audioUrl} download="sopkit-voiceover.wav">
											<Download aria-hidden="true" className="size-4" />
											Download WAV
										</a>
									</Button>
								</div>
							</ToolPreviewFrame>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
			<p className="text-xs leading-relaxed text-(--color-text-secondary)">All voices are computer-made. Say so when you publish a recording, if your platform or law asks for it.</p>
		</ToolShell>
	);
}

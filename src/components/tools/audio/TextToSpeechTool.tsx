"use client";

import {
	AudioLines,
	Check,
	Download,
	LoaderCircle,
	Pause,
	Play,
	RotateCcw,
	Sparkles,
	Trash2,
	Volume2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KokoroTTS as KokoroTTSInstance } from "kokoro-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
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
import type { LocalModelStatus } from "@/components/tools/shared/LocalModelPicker";

type ProviderMode = "local" | "openai" | "system";
type KokoroVoiceId = keyof KokoroTTSInstance["voices"];

interface VoiceOption<Id extends string = string> {
	id: Id;
	name: string;
	tone: string;
}

const SAMPLE_SCRIPT =
	"Somewhere between the first cup of coffee and the first light of morning, a good idea finds its voice.";

const KOKORO_VOICES: VoiceOption<KokoroVoiceId>[] = [
	{ id: "af_heart", name: "Heart", tone: "Warm storyteller" },
	{ id: "af_bella", name: "Bella", tone: "Expressive narrator" },
	{ id: "af_nicole", name: "Nicole", tone: "Soft and close" },
	{ id: "af_sarah", name: "Sarah", tone: "Clear and steady" },
	{ id: "am_fenrir", name: "Fenrir", tone: "Low and assured" },
	{ id: "am_michael", name: "Michael", tone: "Relaxed narrator" },
	{ id: "bf_emma", name: "Emma", tone: "British and composed" },
	{ id: "bm_george", name: "George", tone: "British storyteller" },
];

const OPENAI_VOICES: VoiceOption[] = [
	{ id: "alloy", name: "Alloy", tone: "Even and versatile" },
	{ id: "ash", name: "Ash", tone: "Assured and direct" },
	{ id: "ballad", name: "Ballad", tone: "Warm and reflective" },
	{ id: "coral", name: "Coral", tone: "Bright and friendly" },
	{ id: "echo", name: "Echo", tone: "Clear and crisp" },
	{ id: "fable", name: "Fable", tone: "Expressive storyteller" },
	{ id: "marin", name: "Marin", tone: "Natural and balanced" },
	{ id: "nova", name: "Nova", tone: "Lively and conversational" },
	{ id: "onyx", name: "Onyx", tone: "Grounded and calm" },
	{ id: "sage", name: "Sage", tone: "Measured and smooth" },
	{ id: "shimmer", name: "Shimmer", tone: "Gentle and reassuring" },
	{ id: "verse", name: "Verse", tone: "Dynamic and engaging" },
	{ id: "cedar", name: "Cedar", tone: "Natural and rich" },
];

function makeWaveBlob(samples: Float32Array, sampleRate: number): Blob {
	const bytesPerSample = 2;
	const buffer = new ArrayBuffer(44 + samples.length * bytesPerSample);
	const view = new DataView(buffer);
	const writeText = (offset: number, value: string) => {
		for (let index = 0; index < value.length; index += 1) {
			view.setUint8(offset + index, value.charCodeAt(index));
		}
	};
	writeText(0, "RIFF");
	view.setUint32(4, 36 + samples.length * bytesPerSample, true);
	writeText(8, "WAVE");
	writeText(12, "fmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, 1, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * bytesPerSample, true);
	view.setUint16(32, bytesPerSample, true);
	view.setUint16(34, 16, true);
	writeText(36, "data");
	view.setUint32(40, samples.length * bytesPerSample, true);
	for (let index = 0; index < samples.length; index += 1) {
		const sample = Math.max(-1, Math.min(1, samples[index]));
		view.setInt16(44 + index * bytesPerSample, sample < 0 ? sample * 32768 : sample * 32767, true);
	}
	return new Blob([buffer], { type: "audio/wav" });
}

function progressPercent(progress: unknown): number | null {
	if (!progress || typeof progress !== "object") return null;
	const event = progress as { progress?: unknown; loaded?: unknown; total?: unknown };
	let value = typeof event.progress === "number" ? event.progress : null;
	if (value === null && typeof event.loaded === "number" && typeof event.total === "number" && event.total > 0) {
		value = (event.loaded / event.total) * 100;
	}
	if (value === null || !Number.isFinite(value)) return null;
	return Math.max(0, Math.min(100, value <= 1 ? value * 100 : value));
}

export default function TextToSpeechTool() {
	const [mode, setMode] = useState<ProviderMode>("local");
	const [text, setText] = useState(SAMPLE_SCRIPT);
	const [speed, setSpeed] = useState([1]);
	const [pitch, setPitch] = useState([1]);
	const [localVoiceId, setLocalVoiceId] = useState<KokoroVoiceId>("af_heart");
	const [openaiVoiceId, setOpenaiVoiceId] = useState("marin");
	const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);
	const [systemVoiceId, setSystemVoiceId] = useState("");
	const [apiKey, setApiKey] = useState("");
	const [voiceDirection, setVoiceDirection] = useState("Speak naturally, like a warm, clear narrator.");
	const [modelKey, setModelKey] = useState(LOCAL_TTS_MODELS[0].key);
	const [readyModelKey, setReadyModelKey] = useState("");
	const [modelLoading, setModelLoading] = useState(false);
	const [modelProgress, setModelProgress] = useState<number | null>(null);
	const [modelError, setModelError] = useState("");
	const [isGenerating, setIsGenerating] = useState(false);
	const [isSystemSpeaking, setIsSystemSpeaking] = useState(false);
	const [isSystemPaused, setIsSystemPaused] = useState(false);
	const [audioUrl, setAudioUrl] = useState("");
	const [audioFormat, setAudioFormat] = useState<"wav" | "mp3">("wav");
	const [audioLabel, setAudioLabel] = useState("");
	const [generatedSettingsSignature, setGeneratedSettingsSignature] = useState("");
	const [error, setError] = useState("");
	const ttsRef = useRef<KokoroTTSInstance | null>(null);
	const ttsModelKeyRef = useRef("");
	const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
	const audioRef = useRef<HTMLAudioElement>(null);

	const selectedModel = useMemo(
		() => LOCAL_TTS_MODELS.find((model) => model.key === modelKey) ?? LOCAL_TTS_MODELS[0],
		[modelKey],
	);
	const localModelStatus: LocalModelStatus =
		modelLoading ? "loading" : modelError ? "error" : readyModelKey === modelKey ? "ready" : "idle";
	const voices = mode === "local" ? KOKORO_VOICES : OPENAI_VOICES;
	const voiceId = mode === "local" ? localVoiceId : openaiVoiceId;
	const updateVoiceId = (nextVoiceId: string) => {
		if (mode === "local") setLocalVoiceId(nextVoiceId as KokoroVoiceId);
		else setOpenaiVoiceId(nextVoiceId);
	};
	const selectedVoice = voices.find((voice) => voice.id === voiceId) ?? voices[0];
	const audioSettingsSignature = useMemo(
		() => JSON.stringify({
			mode,
			text,
			voiceId,
			speed: speed[0],
			modelKey: mode === "local" ? modelKey : "",
			voiceDirection: mode === "openai" ? voiceDirection : "",
		}),
		[mode, modelKey, speed, text, voiceDirection, voiceId],
	);
	const isAudioStale = Boolean(audioUrl && generatedSettingsSignature !== audioSettingsSignature);
	const featuredVoices = mode === "local"
		? KOKORO_VOICES.slice(0, 4)
		: ["ballad", "coral", "fable", "marin"].map((id) => OPENAI_VOICES.find((voice) => voice.id === id)!);
	const speedBounds = mode === "openai" ? { min: 0.25, max: 4, step: 0.05 } : { min: 0.5, max: 2, step: 0.1 };

	useEffect(() => {
		if (!("speechSynthesis" in window)) return;
		const loadVoices = () => {
			const available = window.speechSynthesis.getVoices();
			setSystemVoices(available);
			setSystemVoiceId((current) => current || available[0]?.voiceURI || "");
		};
		loadVoices();
		window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
		return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
	}, []);

	useEffect(() => {
		return () => {
			if (audioUrl) URL.revokeObjectURL(audioUrl);
		};
	}, [audioUrl]);

	useEffect(() => {
		return () => {
			if ("speechSynthesis" in window) window.speechSynthesis.cancel();
		};
	}, []);

	const stopSystemSpeech = () => {
		if ("speechSynthesis" in window) window.speechSynthesis.cancel();
		setIsSystemSpeaking(false);
		setIsSystemPaused(false);
	};

	const playSystemSpeech = () => {
		if (!text.trim()) {
			setError("Add some text before playing a voice preview.");
			return;
		}
		if (!("speechSynthesis" in window)) {
			setError("This browser does not provide a system speech voice.");
			return;
		}
		if (window.speechSynthesis.speaking && window.speechSynthesis.paused) {
			window.speechSynthesis.resume();
			setIsSystemPaused(false);
			setIsSystemSpeaking(true);
			return;
		}
		if (window.speechSynthesis.speaking) {
			window.speechSynthesis.pause();
			setIsSystemPaused(true);
			return;
		}
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.voice = systemVoices.find((voice) => voice.voiceURI === systemVoiceId) ?? null;
		utterance.rate = speed[0];
		utterance.pitch = pitch[0];
		utterance.onstart = () => {
			setIsSystemSpeaking(true);
			setIsSystemPaused(false);
		};
		utterance.onend = () => {
			setIsSystemSpeaking(false);
			setIsSystemPaused(false);
		};
		utterance.onerror = (event) => {
			if (event.error === "canceled" || event.error === "interrupted") return;
			setError("The selected system voice could not read this script.");
			setIsSystemSpeaking(false);
			setIsSystemPaused(false);
		};
		utteranceRef.current = utterance;
		window.speechSynthesis.speak(utterance);
	};

	const loadLocalModel = async () => {
		setModelLoading(true);
		setModelProgress(0);
		setModelError("");
		setError("");
		try {
			if (selectedModel.device === "webgpu" && !("gpu" in navigator)) {
				throw new Error("WebGPU is not available here. Choose the compact WebAssembly model instead.");
			}
			if (!ttsRef.current || ttsModelKeyRef.current !== modelKey) {
				const { KokoroTTS } = await import("kokoro-js");
				const model = await KokoroTTS.from_pretrained(selectedModel.modelId, {
					device: selectedModel.device,
					dtype: selectedModel.dtype,
					progress_callback: (event) => setModelProgress(progressPercent(event)),
				});
				ttsRef.current = model;
				ttsModelKeyRef.current = modelKey;
			}
			setReadyModelKey(modelKey);
			setModelProgress(100);
		} catch (cause) {
			if (cause instanceof Error && /failed to fetch|networkerror|load failed/i.test(cause.message)) {
				setModelError("Could not download the model from Hugging Face. Check your connection and try again.");
			} else {
				setModelError(cause instanceof Error ? cause.message : "The model could not be downloaded. Check your connection and try again.");
			}
		} finally {
			setModelLoading(false);
		}
	};

	const generateSpeech = async () => {
		if (!text.trim()) {
			setError("Add some text before generating audio.");
			return;
		}
		setError("");
		setAudioUrl("");
		setAudioLabel("");
		setIsGenerating(true);
		try {
			let audioBlob: Blob;
			if (mode === "openai") {
				if (!apiKey.trim()) throw new Error("Add an OpenAI API key to generate audio.");
				const response = await fetch("https://api.openai.com/v1/audio/speech", {
					method: "POST",
					headers: {
						Authorization: `Bearer ${apiKey.trim()}`,
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						model: "gpt-4o-mini-tts",
						voice: voiceId,
						input: text,
						instructions: voiceDirection.trim() || undefined,
						speed: speed[0],
						response_format: "mp3",
					}),
				});
				if (!response.ok) {
					const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
					throw new Error(payload?.error?.message ?? `OpenAI could not generate audio (${response.status}).`);
				}
				audioBlob = await response.blob();
				setAudioFormat("mp3");
			} else {
				if (!ttsRef.current || ttsModelKeyRef.current !== modelKey) {
					throw new Error("Download and prepare the selected local model first.");
				}
				const result = await ttsRef.current.generate(text, { voice: localVoiceId, speed: speed[0] });
				audioBlob = makeWaveBlob(result.audio, result.sampling_rate);
				setAudioFormat("wav");
			}
			setAudioLabel(`${mode === "openai" ? "OpenAI" : "Kokoro"} · ${selectedVoice.name}`);
			setGeneratedSettingsSignature(audioSettingsSignature);
			setAudioUrl(URL.createObjectURL(audioBlob));
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Audio generation failed. Please try again.");
		} finally {
			setIsGenerating(false);
		}
	};

	const clearScript = () => {
		setText("");
		setError("");
		setAudioUrl("");
		setAudioLabel("");
		setGeneratedSettingsSignature("");
		stopSystemSpeech();
	};

	const modeTabs = [
		{ value: "local", label: "Local model" },
		{ value: "openai", label: "OpenAI API" },
		{ value: "system", label: "System voice" },
	];

	return (
		<ToolShell>
			<div className="space-y-2">
				<h2 className="text-xl font-semibold tracking-tight text-(--color-text-primary)">Give your words a voice</h2>
				<p className="max-w-2xl text-sm leading-relaxed text-(--color-text-secondary)">
					Write a script, choose a voice character, then listen or download the finished audio.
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
							hint="Up to 4,096 characters. Paragraph breaks help shape the narration."
						>
							<Textarea
								id="tts-script"
								value={text}
								onChange={(event) => setText(event.target.value)}
								maxLength={4096}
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
								<Button type="button" variant="ghost" onClick={clearScript} disabled={!text && !audioUrl}>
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
								setMode(value as ProviderMode);
								setError("");
								if (value !== "system") stopSystemSpeech();
							}}
							ariaLabel="Speech provider"
						/>
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							Local stays on this device after a model download · OpenAI sends your script and may charge · System voice is instant but cannot be exported.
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
							/>
						)}

						{mode === "openai" && (
							<div className="space-y-4">
								<ToolField
									label="OpenAI API key"
									fieldId="tts-openai-key"
									hint="Kept in this tab’s memory and sent directly to OpenAI. SopKit does not save it."
								>
									<Input
										id="tts-openai-key"
										type="password"
										autoComplete="off"
										required
										value={apiKey}
										onChange={(event) => setApiKey(event.target.value)}
										placeholder="sk-…"
										className="min-h-11"
									/>
								</ToolField>
								<ToolField label="Voice direction" fieldId="tts-voice-direction" hint="Describe the delivery, such as calm, excited, or measured.">
									<Textarea id="tts-voice-direction" value={voiceDirection} onChange={(event) => setVoiceDirection(event.target.value)} maxLength={500} className="min-h-20" />
								</ToolField>
								<div className="border border-(--color-border) bg-(--color-background-muted) p-3 text-xs leading-relaxed text-(--color-text-secondary)">
									OpenAI may charge for usage. Its current Speech API is scheduled to retire on January 6, 2027; local Kokoro remains available for private generation. A browser key can be inspected on this device, so use a restricted key with a spending limit.
								</div>
								<ToolPrivacyNote>The script and key go directly from your browser to OpenAI for this request; SopKit does not receive them.</ToolPrivacyNote>
							</div>
						)}

						{mode === "system" && (
							<div className="space-y-3">
								{systemVoices.length > 0 ? (
									<ToolField label="Voice" fieldId="tts-system-voice">
										<Select value={systemVoiceId} onValueChange={setSystemVoiceId}>
											<SelectTrigger id="tts-system-voice" className="w-full">
												<SelectValue placeholder="Choose a system voice" />
											</SelectTrigger>
											<SelectContent>
												{systemVoices.map((voice) => (
													<SelectItem key={voice.voiceURI} value={voice.voiceURI}>
														{voice.name} · {voice.lang}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</ToolField>
								) : (
									<p className="text-sm text-(--color-text-secondary)">No system voices were found in this browser.</p>
								)}
								<p className="text-xs leading-relaxed text-(--color-text-secondary)">System voices play instantly, but the browser cannot export them as an audio file.</p>
								<ToolPrivacyNote>Playback stays on this device.</ToolPrivacyNote>
							</div>
						)}

						{mode !== "system" && (
							<div className="space-y-4">
								<ToolSectionTitle>Voice characters</ToolSectionTitle>
								<div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose a voice character">
									{featuredVoices.map((voice) => (
										<Button
											key={voice.id}
											type="button"
											variant={voice.id === voiceId ? "secondary" : "outline"}
											aria-pressed={voice.id === voiceId}
											className="h-auto min-h-14 flex-col items-start justify-center gap-0.5 px-3 py-2 text-left"
											onClick={() => updateVoiceId(voice.id)}
										>
											<span className="flex w-full items-center justify-between gap-2 text-sm font-semibold">
												{voice.name}
												{voice.id === voiceId && <Check aria-hidden="true" className="size-3.5" />}
											</span>
											<span className="text-xs font-normal text-(--color-text-secondary)">{voice.tone}</span>
										</Button>
									))}
								</div>
								<ToolField label="Browse all voices" fieldId="tts-voice-library">
									<Select value={voiceId} onValueChange={updateVoiceId}>
										<SelectTrigger id="tts-voice-library" className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{voices.map((voice) => (
												<SelectItem key={voice.id} value={voice.id}>
													{voice.name} · {voice.tone}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</ToolField>
							</div>
						)}

						{mode !== "system" && (
							<ToolField label={`Speaking pace · ${speed[0].toFixed(1)}×`} fieldId="tts-speed">
								<Slider id="tts-speed" value={speed} onValueChange={setSpeed} min={speedBounds.min} max={speedBounds.max} step={speedBounds.step} />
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
								<div className="flex gap-2">
									<Button type="button" onClick={playSystemSpeech} disabled={!text.trim() || systemVoices.length === 0}>
										{isSystemSpeaking && !isSystemPaused ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
										{isSystemPaused ? "Resume" : isSystemSpeaking ? "Pause" : "Read aloud"}
									</Button>
									<Button type="button" variant="outline" onClick={stopSystemSpeech} disabled={!isSystemSpeaking}>
										<RotateCcw aria-hidden="true" className="size-4" />
										Stop
									</Button>
								</div>
							) : (
								<Button
									type="button"
									className="w-full"
									onClick={generateSpeech}
									disabled={!text.trim() || isGenerating || (mode === "local" && localModelStatus !== "ready") || (mode === "openai" && !apiKey.trim())}
								>
									{isGenerating ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Play aria-hidden="true" className="size-4" />}
									{isGenerating ? "Making your audio…" : "Generate voiceover"}
								</Button>
							)}
							{error && <p className="text-sm text-destructive" role="alert">{error}</p>}
							{isGenerating && <p className="text-xs text-(--color-text-secondary)" role="status">This can take a moment for longer scripts.</p>}
						</div>
					</ToolPanel>

					{audioUrl && (
						<ToolPanel>
							<ToolSectionTitle>
								<Volume2 aria-hidden="true" className="size-4" />
								Your audio
							</ToolSectionTitle>
							<ToolPreviewFrame className="space-y-3">
								<audio ref={audioRef} controls src={audioUrl} className="w-full" aria-label="Generated speech audio" />
								{isAudioStale && (
									<p className="text-xs leading-relaxed text-(--color-text-secondary)" role="status">
										The script or voice settings changed after this file was generated. It still plays as the previous version.
									</p>
								)}
								<div className="flex flex-wrap items-center justify-between gap-3">
									<p className="text-xs text-(--color-text-secondary)">Generated with {audioLabel} · {audioFormat.toUpperCase()}</p>
									<Button asChild type="button" variant="outline">
										<a href={audioUrl} download={`sopkit-voiceover.${audioFormat}`}>
											<Download aria-hidden="true" className="size-4" />
											Download {audioFormat.toUpperCase()}
										</a>
									</Button>
								</div>
							</ToolPreviewFrame>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
			<p className="text-xs leading-relaxed text-(--color-text-secondary)">Voices are synthetic. Local and system playback stay in this tab; OpenAI receives the script only when you choose that provider.</p>
		</ToolShell>
	);
}

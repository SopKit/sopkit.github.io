"use client";

import { Check, Clipboard, Download, Mic, MicOff, Sparkles, Trash2, Waves } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { pageHref } from "@/seo/canonical";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LocalModelPicker } from "@/components/tools/shared/LocalModelPicker";
import type { LocalModelStatus } from "@/components/tools/shared/LocalModelPicker";
import {
	ToolDropzone,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { LOCAL_STT_MODELS } from "@/features/local-models/catalog";

type Transcriber = (
	audio: Float32Array,
	options?: Record<string, unknown>,
) => Promise<{ text?: string } | Array<{ text?: string }> | string>;

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const MAX_AUDIO_SECONDS = 5 * 60;

async function hasSupportedAudioSignature(file: File): Promise<boolean> {
	const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
	const ascii = (offset: number, value: string) =>
		value.split("").every((character, index) => bytes[offset + index] === character.charCodeAt(0));
	const isMpegFrame = bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;

	return (
		(ascii(0, "RIFF") && ascii(8, "WAVE")) ||
		ascii(0, "OggS") ||
		ascii(0, "fLaC") ||
		ascii(0, "ID3") ||
		ascii(4, "ftyp") ||
		(bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) ||
		isMpegFrame
	);
}

function percentFromProgress(progress: unknown): number | null {
	if (!progress || typeof progress !== "object") return null;
	const event = progress as { progress?: unknown; loaded?: unknown; total?: unknown };
	let value = typeof event.progress === "number" ? event.progress : null;
	if (value === null && typeof event.loaded === "number" && typeof event.total === "number" && event.total > 0) {
		value = (event.loaded / event.total) * 100;
	}
	if (value === null || !Number.isFinite(value)) return null;
	return Math.max(0, Math.min(100, value <= 1 ? value * 100 : value));
}

function formatModelLoadError(cause: unknown): string {
	if (cause instanceof Error) {
		if (/failed to fetch|networkerror|load failed/i.test(cause.message)) {
			return "Could not download the model from Hugging Face. Check your connection and try again.";
		}
		if (cause.message.trim()) return cause.message;
	}
	return "The model could not be downloaded. Check your connection and try again.";
}

function formatTime(seconds: number): string {
	const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
	const remainder = (seconds % 60).toString().padStart(2, "0");
	return `${minutes}:${remainder}`;
}

export default function SpeechToTextTool() {
	const [modelKey, setModelKey] = useState(LOCAL_STT_MODELS[0].key);
	const [readyModelKey, setReadyModelKey] = useState("");
	const [modelLoading, setModelLoading] = useState(false);
	const [modelProgress, setModelProgress] = useState<number | null>(null);
	const [modelError, setModelError] = useState("");
	const [recording, setRecording] = useState(false);
	const [isStartingRecording, setIsStartingRecording] = useState(false);
	const [elapsed, setElapsed] = useState(0);
	const [audioDuration, setAudioDuration] = useState<number | null>(null);
	const [audioMetadataError, setAudioMetadataError] = useState(false);
	const [recordingUrl, setRecordingUrl] = useState("");
	const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null);
	const [audioSourceName, setAudioSourceName] = useState("");
	const [audioSourceType, setAudioSourceType] = useState<"file" | "microphone" | null>(null);
	const [audioRevision, setAudioRevision] = useState(0);
	const [transcript, setTranscript] = useState("");
	const [transcriptRevision, setTranscriptRevision] = useState(0);
	const [isTranscribing, setIsTranscribing] = useState(false);
	const [error, setError] = useState("");
	const [transcriptionAnnouncement, setTranscriptionAnnouncement] = useState("");
	const [copyError, setCopyError] = useState("");
	const [copied, setCopied] = useState(false);
	const mountedRef = useRef(false);
	const startRecordingGuardRef = useRef(false);
	const recordingStartedAtRef = useRef(0);
	const mediaRecorderRef = useRef<MediaRecorder | null>(null);
	const mediaStreamRef = useRef<MediaStream | null>(null);
	const recordingChunksRef = useRef<Blob[]>([]);
	const transcriberRef = useRef<Transcriber | null>(null);
	const transcriberModelKeyRef = useRef("");

	const selectedModel = useMemo(
		() => LOCAL_STT_MODELS.find((model) => model.key === modelKey) ?? LOCAL_STT_MODELS[0],
		[modelKey],
	);
	const localModelStatus: LocalModelStatus =
		modelLoading ? "loading" : modelError ? "error" : readyModelKey === modelKey ? "ready" : "idle";

	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			const recorder = mediaRecorderRef.current;
			if (recorder && recorder.state !== "inactive") recorder.stop();
			mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
		};
	}, []);

	useEffect(() => {
		if (!recording) return;
		const timer = window.setInterval(() => {
			const elapsedSeconds = Math.floor((Date.now() - recordingStartedAtRef.current) / 1000);
			setElapsed(Math.min(MAX_AUDIO_SECONDS, elapsedSeconds));
			if (elapsedSeconds >= MAX_AUDIO_SECONDS) {
				const recorder = mediaRecorderRef.current;
				if (recorder?.state === "recording") recorder.stop();
			}
		}, 1000);
		return () => window.clearInterval(timer);
	}, [recording]);

	useEffect(() => {
		if (!recordingUrl) return;
		return () => URL.revokeObjectURL(recordingUrl);
	}, [recordingUrl]);

	const loadModel = async () => {
		setModelLoading(true);
		setModelProgress(0);
		setModelError("");
		setError("");
		try {
			if (!transcriberRef.current || transcriberModelKeyRef.current !== modelKey) {
				const { pipeline } = await import("@huggingface/transformers");
				const transcriber = await pipeline(
					"automatic-speech-recognition",
					selectedModel.modelId,
					{
						device: "wasm",
						dtype: selectedModel.dtype ?? "q8",
						progress_callback: (event) => setModelProgress(percentFromProgress(event)),
					},
				);
				transcriberRef.current = transcriber as unknown as Transcriber;
				transcriberModelKeyRef.current = modelKey;
			}
			if (!mountedRef.current) return;
			setReadyModelKey(modelKey);
			setModelProgress(100);
		} catch (cause) {
			if (mountedRef.current) setModelError(formatModelLoadError(cause));
		} finally {
			if (mountedRef.current) setModelLoading(false);
		}
	};

	const startRecording = async () => {
		if (startRecordingGuardRef.current || recording) return;
		startRecordingGuardRef.current = true;
		setIsStartingRecording(true);
		setError("");
		setRecordingBlob(null);
		setRecordingUrl("");
		setAudioSourceName("Microphone recording");
		setAudioSourceType("microphone");
		setAudioRevision((value) => value + 1);
		setAudioDuration(null);
		setAudioMetadataError(false);
		setElapsed(0);
		try {
			if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
				throw new Error("Microphone recording is not supported in this browser.");
			}
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			if (!mountedRef.current) {
				stream.getTracks().forEach((track) => track.stop());
				return;
			}
			mediaStreamRef.current = stream;
			const preferredType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
			const recorder = preferredType ? new MediaRecorder(stream, { mimeType: preferredType }) : new MediaRecorder(stream);
			mediaRecorderRef.current = recorder;
			recordingChunksRef.current = [];
			recorder.addEventListener("dataavailable", (event) => {
				if (event.data.size > 0) recordingChunksRef.current.push(event.data);
			});
			recorder.addEventListener("stop", () => {
				const blob = new Blob(recordingChunksRef.current, { type: recorder.mimeType || "audio/webm" });
				const duration = Math.min(MAX_AUDIO_SECONDS, (Date.now() - recordingStartedAtRef.current) / 1000);
				recordingStartedAtRef.current = 0;
				mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
				mediaStreamRef.current = null;
				if (!mountedRef.current) return;
				setRecordingBlob(blob);
				setAudioDuration(duration);
				setAudioMetadataError(false);
				setElapsed(Math.ceil(duration));
				setRecordingUrl(URL.createObjectURL(blob));
				setRecording(false);
				setTranscriptionAnnouncement("Recording stopped. Your audio is ready to transcribe.");
			});
			recorder.start();
			recordingStartedAtRef.current = Date.now();
			setRecording(true);
			setTranscriptionAnnouncement("Recording started.");
		} catch (cause) {
			mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
			mediaStreamRef.current = null;
			setAudioSourceType(null);
			setAudioSourceName("");
			if (mountedRef.current) {
				setError(cause instanceof Error ? cause.message : "The microphone could not be started. Check browser permissions.");
			}
		} finally {
			startRecordingGuardRef.current = false;
			if (mountedRef.current) setIsStartingRecording(false);
		}
	};

	const chooseAudioFile = async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		setError("");
		setRecordingBlob(null);
		setRecordingUrl("");
		setAudioSourceName("");
		setAudioSourceType(null);
		setAudioRevision((value) => value + 1);
		setAudioDuration(null);
		setAudioMetadataError(false);
		if (file.size === 0 || file.size > MAX_AUDIO_BYTES) {
			setError("Choose an audio file up to 25 MB.");
			return;
		}
		if (!(await hasSupportedAudioSignature(file))) {
			setError("This file does not look like supported audio. Choose an MP3, WAV, M4A, OGG, WebM, FLAC, or AAC file.");
			return;
		}
		if (!mountedRef.current) return;
		setRecordingBlob(file);
		setAudioSourceName(file.name);
		setAudioSourceType("file");
		setElapsed(0);
		setAudioDuration(null);
		setRecordingUrl(URL.createObjectURL(file));
	};

	const clearAudio = () => {
		setRecordingBlob(null);
		setRecordingUrl("");
		setAudioSourceName("");
		setAudioSourceType(null);
		setAudioRevision((value) => value + 1);
		setElapsed(0);
		setAudioDuration(null);
		setAudioMetadataError(false);
		setError("");
	};

	const stopRecording = () => {
		if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
		setRecording(false);
	};

	const transcribeRecording = async () => {
		if (!recordingBlob) {
			setError("Record a short clip before transcribing.");
			return;
		}
		if (!transcriberRef.current || transcriberModelKeyRef.current !== modelKey) {
			setError("Download and prepare the selected model first.");
			return;
		}
		if (audioDuration === null) {
			setError("Wait for the audio duration to finish checking before transcribing.");
			return;
		}
		if (audioDuration > MAX_AUDIO_SECONDS) {
			setError("Audio must be five minutes or shorter. Trim it and try again.");
			return;
		}
		setError("");
		setTranscriptionAnnouncement("Transcription started.");
		setIsTranscribing(true);
		let audioContext: AudioContext | undefined;
		try {
			const decodedContext = new AudioContext();
			audioContext = decodedContext;
			const decoded = await decodedContext.decodeAudioData(await recordingBlob.arrayBuffer());
			if (!mountedRef.current) return;
			if (decoded.duration > MAX_AUDIO_SECONDS) {
				setError("Audio must be five minutes or shorter. Trim it and try again.");
				setTranscriptionAnnouncement("Audio is longer than five minutes.");
				return;
			}
			const targetRate = 16_000;
			const outputLength = Math.ceil(decoded.duration * targetRate);
			const offlineContext = new OfflineAudioContext(1, outputLength, targetRate);
			const source = offlineContext.createBufferSource();
			source.buffer = decoded;
			source.connect(offlineContext.destination);
			source.start();
			const resampled = await offlineContext.startRendering();
			const samples = resampled.getChannelData(0).slice();
			const result = await transcriberRef.current(samples, { sampling_rate: targetRate, chunk_length_s: 30, stride_length_s: 5 });
			if (!mountedRef.current) return;
			const text = typeof result === "string" ? result : Array.isArray(result) ? result.map((part) => part.text ?? "").join(" ") : result.text ?? "";
			setTranscript(text.trim());
			setTranscriptRevision(audioRevision);
			setTranscriptionAnnouncement(text.trim() ? "Transcription complete. The editable transcript is ready." : "No speech was detected. Try a clearer or longer recording.");
			if (!text.trim()) setError("No speech was detected. Try a clearer or longer recording.");
		} catch {
			if (!mountedRef.current) return;
			setError("This audio could not be transcribed. Try a shorter clip, a different supported format, or another model.");
			setTranscriptionAnnouncement("Transcription failed.");
		} finally {
			await audioContext?.close().catch(() => undefined);
			if (mountedRef.current) setIsTranscribing(false);
		}
	};

	const copyTranscript = async () => {
		setCopyError("");
		try {
			await navigator.clipboard.writeText(transcript);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1800);
		} catch {
			setCopyError("Clipboard access is unavailable. Select the transcript and copy it manually.");
		}
	};

	const downloadTranscript = () => {
		const url = URL.createObjectURL(new Blob([transcript], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = "sopkit-transcript.txt";
		link.click();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	};

	return (
		<ToolShell>
			<div className="space-y-2">
				<h2 className="text-xl font-semibold tracking-tight text-(--color-text-primary)">Transcribe speech on your device</h2>
				<p className="max-w-2xl text-sm leading-relaxed text-(--color-text-secondary)">
					Choose a Whisper model, then record or add audio and edit the transcript in your browser.
				</p>
			</div>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle>
							<Mic aria-hidden="true" className="size-4" />
								Audio input
						</ToolSectionTitle>
						<ToolPreviewFrame className="space-y-4 text-center">
							<div className="flex min-h-36 flex-col items-center justify-center gap-3">
								<div className="flex size-14 items-center justify-center border border-(--color-border-emphasized) bg-(--color-background-card) text-(--color-text-accent)">
									<Waves aria-hidden="true" className="size-6" />
								</div>
								<p className="text-sm font-medium text-(--color-text-primary)">
									{recording
										? `Recording · ${formatTime(elapsed)} / 05:00`
										: recordingBlob
											? audioMetadataError
												? "Could not check clip duration"
												: audioDuration === null ? "Checking clip duration…" : `Audio ready · ${formatTime(elapsed)}`
											: "Record or add an audio file"}
								</p>
								<p className="max-w-sm text-xs leading-relaxed text-(--color-text-secondary)">
									{recording ? "Speak clearly, then stop when you’re done." : recordingBlob ? audioSourceName : "Record here or choose a clip from your device. Audio stays in this tab."}
								</p>
							</div>
							<ToolDropzone
								title="Choose an audio file"
								subtitle="MP3, WAV, M4A, OGG, WebM, FLAC, or AAC · up to 25 MB and 5 minutes"
								accept="audio/*,.m4a,.mp3,.wav,.ogg,.webm,.flac,.aac"
								onFiles={chooseAudioFile}
								disabled={recording || isTranscribing}
							/>
							<div className="flex flex-wrap justify-center gap-2">
								{recording ? (
									<Button type="button" variant="destructive" onClick={stopRecording}>
										<MicOff aria-hidden="true" className="size-4" />
										Stop recording
									</Button>
								) : (
									<Button type="button" onClick={startRecording} disabled={modelLoading || isTranscribing || isStartingRecording}>
										<Mic aria-hidden="true" className="size-4" />
										{isStartingRecording ? "Requesting microphone…" : recordingBlob ? "Record again" : "Start recording"}
									</Button>
								)}
								{recordingBlob && !recording && (
									<Button type="button" variant="outline" onClick={transcribeRecording} disabled={isTranscribing || localModelStatus !== "ready" || audioDuration === null || audioDuration > MAX_AUDIO_SECONDS}>
										{isTranscribing ? "Transcribing…" : "Transcribe audio"}
									</Button>
								)}
								{recordingBlob && !recording && (
									<Button type="button" variant="ghost" onClick={clearAudio} disabled={isTranscribing}>
										<Trash2 aria-hidden="true" className="size-4" />
										Clear clip
									</Button>
								)}
							</div>
							{recordingUrl && (
								<audio
									controls
									src={recordingUrl}
									className="mx-auto w-full max-w-md"
									aria-label="Audio to transcribe"
									onLoadedMetadata={(event) => {
										const duration = event.currentTarget.duration;
										if (!Number.isFinite(duration)) {
											if (audioSourceType === "file") {
												setAudioMetadataError(true);
												setError("Could not check this file’s duration. Try saving it as MP3 or WAV and choose it again.");
											}
											return;
										}
										setAudioMetadataError(false);
										setAudioDuration(duration);
										setElapsed(Math.min(MAX_AUDIO_SECONDS, Math.ceil(duration)));
										if (duration > MAX_AUDIO_SECONDS) setError("Audio is longer than five minutes. Trim it before transcribing.");
									}}
									onError={() => {
										setAudioMetadataError(true);
										setError("Could not read this audio clip in the browser. Try another file or format.");
									}}
								/>
							)}
							{error && <p className="text-left text-sm text-destructive" role="alert">{error}</p>}
							{isTranscribing && <p className="text-sm text-(--color-text-secondary)">Transcribing on this device. Longer clips can take a little while.</p>}
						</ToolPreviewFrame>
						<p className="sr-only" role="status">{transcriptionAnnouncement}</p>
						<p className="text-xs text-(--color-text-secondary)">Microphone permission is requested only when you start recording. Imported files are checked before the browser decodes them.</p>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle>
							<Sparkles aria-hidden="true" className="size-4" />
							Transcript
						</ToolSectionTitle>
						<ToolField label="Edit the recognized text" fieldId="stt-transcript" hint="Correct names or punctuation here before copying or saving.">
							<Textarea
								id="stt-transcript"
								value={transcript}
								onChange={(event) => {
									setTranscript(event.target.value);
									setCopyError("");
									setTranscriptRevision(audioRevision);
								}}
								placeholder="Your transcription will appear here…"
								className="min-h-48 resize-y leading-relaxed"
							/>
						</ToolField>
						{transcript && transcriptRevision !== audioRevision && (
							<p className="text-xs text-(--color-text-secondary)" role="status">This transcript is from an earlier clip. Transcribing new audio will replace it.</p>
						)}
						{transcript && (
							<div className="flex flex-wrap gap-2">
								<Button type="button" variant="outline" onClick={copyTranscript}>
									{copied ? <Check aria-hidden="true" className="size-4" /> : <Clipboard aria-hidden="true" className="size-4" />}
									{copied ? "Copied" : "Copy text"}
								</Button>
								<Button type="button" variant="outline" onClick={downloadTranscript}>
									<Download aria-hidden="true" className="size-4" />
									Save .txt
								</Button>
								<Button type="button" variant="ghost" onClick={() => {
									setTranscript("");
									setTranscriptRevision(audioRevision);
									setCopyError("");
								}}> 
									<Trash2 aria-hidden="true" className="size-4" />
									Clear text
								</Button>
							</div>
						)}
							{copyError && <p className="text-sm text-destructive" role="alert">{copyError}</p>}
					</ToolPanel>
				</ToolGridMain>

					<ToolGridSide className="order-first md:order-none">
					<ToolPanel>
						<LocalModelPicker
							models={LOCAL_STT_MODELS}
							value={modelKey}
							onChange={(key) => {
								setModelKey(key);
								setModelError("");
							}}
							status={localModelStatus}
							progress={modelProgress}
							error={modelError}
							onLoad={loadModel}
							actionLabel="Download and prepare"
							readyLabel="Model ready for transcription"
							disabled={recording || isTranscribing}
						/>
						<div className="space-y-3 border-t border-(--color-border) pt-4">
							<ToolSectionTitle>How it works</ToolSectionTitle>
							<ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-(--color-text-secondary)">
								<li>Choose a model for speed or language coverage.</li>
								<li>Download it once. Your browser caches the model.</li>
								<li>Record or add a clip, then transcribe locally—even after the model is cached.</li>
							</ol>
						</div>
					</ToolPanel>
					<div className="text-sm text-(--color-text-secondary)">
						Want to create speech instead? <Link href={pageHref("/text-to-speech")} className="font-medium text-(--color-text-accent) underline underline-offset-4">Open text to speech</Link>.
					</div>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

"use client";

import { Check, Clipboard, Download, Mic, MicOff, Sparkles, Square, Trash2, Waves } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { pageHref } from "@/seo/canonical";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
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

import { inspectSound, openSound } from "@/lib/audio/decode";
import { toMono } from "@/lib/audio/dsp";
import { type ModelWorker, connectWorker, downloadPercent, modelLoadError } from "@/lib/audio/model-worker";
import { speechWindows } from "@/lib/audio/speech";
import { WHISPER_LANGUAGES } from "@/lib/audio/whisper-languages";

const MAX_MINUTES = 60;
const MAX_AUDIO_SECONDS = MAX_MINUTES * 60;
/** Whisper listens to sound at this rate. */
const WHISPER_RATE = 16_000;

/** Languages that are written without spaces, so the parts of a transcript are joined without one. */
const NO_SPACES = ["zh", "ja", "th", "lo", "my", "km"];

function microphoneError(cause: unknown): string {
	const name = cause instanceof DOMException ? cause.name : "";
	if (name === "NotAllowedError") return "The browser did not allow the microphone. Open the site settings next to the address, allow the microphone for this page, and press Start recording again. You can also choose a file.";
	if (name === "NotFoundError") return "No microphone was found. Connect one, or choose an audio file.";
	if (name === "NotReadableError") return "The microphone is in use by another program, such as a video call. Close it and press Start recording again.";
	return cause instanceof Error && cause.message ? cause.message : "The microphone could not be started. Check the browser permissions.";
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
	const [language, setLanguage] = useState("en");
	const [listening, setListening] = useState<{ done: number; total: number } | null>(null);
	const [isStopping, setIsStopping] = useState(false);
	const [recordingUrl, setRecordingUrl] = useState("");
	const [recordingBlob, setRecordingBlob] = useState<File | null>(null);
	const [audioSourceName, setAudioSourceName] = useState("");
	const [audioRevision, setAudioRevision] = useState(0);
	const [transcript, setTranscript] = useState("");
	const [transcriptRevision, setTranscriptRevision] = useState(0);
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
	const workerRef = useRef<ModelWorker | null>(null);
	const stopRef = useRef(false);

	const selectedModel = useMemo(
		() => LOCAL_STT_MODELS.find((model) => model.key === modelKey) ?? LOCAL_STT_MODELS[0],
		[modelKey],
	);
	const localModelStatus: LocalModelStatus =
		modelLoading ? "loading" : modelError ? "error" : readyModelKey === modelKey ? "ready" : "idle";

	const isMultilingual = selectedModel.key.endsWith("multilingual");
	const isTranscribing = listening !== null;

	useEffect(() => {
		const code = navigator.language.slice(0, 2).toLowerCase();
		// The page is rendered without a browser, so its language is only known here.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		if (WHISPER_LANGUAGES.some(([known]) => known === code)) setLanguage(code);
	}, []);

	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			stopRef.current = true;
			workerRef.current?.close();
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
			workerRef.current?.close();
			setReadyModelKey("");
			const worker = connectWorker(
				new Worker(new URL("../../../lib/audio/whisper-worker.js", import.meta.url), { type: "module" }),
				(event) => setModelProgress(downloadPercent(event)),
			);
			workerRef.current = worker;
			await worker.ask({ load: { modelId: selectedModel.modelId, dtype: selectedModel.dtype ?? "q8" } });
			if (!mountedRef.current) return;
			setReadyModelKey(modelKey);
			setModelProgress(100);
		} catch (cause) {
			if (mountedRef.current) setModelError(modelLoadError(cause));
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
		setAudioRevision((value) => value + 1);
		setAudioDuration(null);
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
				const blob = new File(recordingChunksRef.current, "Microphone recording", { type: recorder.mimeType || "audio/webm" });
				const duration = Math.min(MAX_AUDIO_SECONDS, (Date.now() - recordingStartedAtRef.current) / 1000);
				recordingStartedAtRef.current = 0;
				mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
				mediaStreamRef.current = null;
				if (!mountedRef.current) return;
				setRecordingBlob(blob);
				setAudioDuration(duration);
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
				setAudioSourceName("");
			if (mountedRef.current) {
				setError(microphoneError(cause));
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
		setAudioRevision((value) => value + 1);
		setAudioDuration(null);
		let seconds: number | undefined;
		try {
			const info = await inspectSound(file);
			if (!info.container) throw new Error(`${file.name} is not an audio or video file this page can recognise. Choose an MP3, WAV, M4A, OGG, WebM, FLAC, AAC or MP4 file.`);
			seconds = info.seconds;
		} catch (cause) {
			if (mountedRef.current) setError(cause instanceof Error ? cause.message : "This file could not be read.");
			return;
		}
		if (!mountedRef.current) return;
		if (seconds && seconds > MAX_AUDIO_SECONDS) setError(`This recording is longer than ${MAX_MINUTES} minutes. Cut it into shorter files first.`);
		setRecordingBlob(file);
		setAudioSourceName(file.name);
		setAudioDuration(seconds ?? null);
		setElapsed(Math.ceil(seconds ?? 0));
		setRecordingUrl(URL.createObjectURL(file));
	};

	const clearAudio = () => {
		setRecordingBlob(null);
		setRecordingUrl("");
		setAudioSourceName("");
		setAudioRevision((value) => value + 1);
		setElapsed(0);
		setAudioDuration(null);
		setError("");
	};

	const stopRecording = () => {
		if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
		setRecording(false);
	};

	const transcribeRecording = async () => {
		const worker = workerRef.current;
		if (!recordingBlob || !worker || localModelStatus !== "ready") return;
		setError("");
		setTranscriptionAnnouncement("Transcription started.");
		setIsStopping(false);
		stopRef.current = false;
		setListening({ done: 0, total: 0 });
		try {
			const sound = toMono(await openSound(recordingBlob, { rate: WHISPER_RATE }));
			const [samples] = sound.channels;
			const seconds = samples.length / sound.rate;
			if (!mountedRef.current) return;
			setAudioDuration(seconds);
			setElapsed(Math.ceil(seconds));
			if (seconds > MAX_AUDIO_SECONDS) throw new Error(`This recording is longer than ${MAX_MINUTES} minutes. Cut it into shorter files first.`);
			setTranscript("");
			setTranscriptRevision(audioRevision);
			let text = "";
			for (const { start, end, silent } of speechWindows(samples, sound.rate)) {
				setListening({ done: start / sound.rate, total: seconds });
				if (!silent) {
					const part = samples.slice(start, end);
					const heard = await worker.ask<string>({ listen: { samples: part, language: isMultilingual ? language : undefined } }, [part.buffer]);
					if (!mountedRef.current) return;
					if (heard) text += (text && !(isMultilingual && NO_SPACES.includes(language)) ? " " : "") + heard;
					setTranscript(text);
				}
				if (stopRef.current) break;
			}
			setTranscriptionAnnouncement(!text ? "No speech was found." : stopRef.current ? "Stopped. The text so far is ready." : "Transcription complete. The editable transcript is ready.");
			if (!text) setError("No speech was found in this recording. Check that it is not silent, or try Whisper Small.");
		} catch (cause) {
			if (!mountedRef.current) return;
			setError(cause instanceof Error && cause.message ? cause.message : "This audio could not be transcribed. Try another file or model.");
			setTranscriptionAnnouncement("Transcription failed.");
		} finally {
			if (mountedRef.current) {
				setListening(null);
				setIsStopping(false);
			}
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
		document.body.append(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	};

	return (
		<ToolShell>
			<div className="space-y-2">
				<h2 className="text-xl font-semibold tracking-tight text-(--color-text-primary)">Transcribe speech on your device</h2>
				<p className="max-w-2xl text-sm leading-relaxed text-(--color-text-secondary)">
					Whisper turns a recording into text inside your browser. Download a model once, add up to an hour of audio, and correct the text here.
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
										? `Recording · ${formatTime(elapsed)} / ${formatTime(MAX_AUDIO_SECONDS)}`
										: recordingBlob
											? audioDuration === null ? "Audio ready" : `Audio ready · ${formatTime(elapsed)}`
											: "Record or add an audio file"}
								</p>
								<p className="max-w-sm text-xs leading-relaxed text-(--color-text-secondary)">
									{recording ? "Speak clearly, then stop when you’re done." : recordingBlob ? audioSourceName : "Record here or choose a clip from your device. Audio stays in this tab."}
								</p>
							</div>
							<ToolDropzone
								title="Choose an audio file"
								subtitle={`MP3, WAV, M4A, OGG, WebM, FLAC, AAC, or the sound of an MP4 video · up to ${MAX_MINUTES} minutes`}
								accept="audio/*,video/mp4,video/webm,.m4a,.mp3,.wav,.ogg,.opus,.webm,.flac,.aac,.mp4"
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
									<Button type="button" variant="outline" onClick={transcribeRecording} disabled={isTranscribing || localModelStatus !== "ready" || (audioDuration !== null && audioDuration > MAX_AUDIO_SECONDS)}>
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
								/>
							)}
							{error && <p className="text-left text-sm text-destructive" role="alert">{error}</p>}
							{recordingBlob && !recording && localModelStatus !== "ready" && (
								<p className="text-sm text-(--color-text-secondary)">Press “Download and prepare” in the model box, then Transcribe audio.</p>
							)}
							{listening && (
								<div className="space-y-3">
									<Progress value={listening.total ? (listening.done / listening.total) * 100 : null} aria-label="Transcription progress" />
									<p className="text-sm text-(--color-text-secondary)">
										{isStopping
											? "Stopping after this part."
											: listening.total
												? `Heard ${formatTime(Math.floor(listening.done))} of ${formatTime(Math.ceil(listening.total))}. The text appears below as it is ready.`
												: "Reading the audio file…"}
									</p>
									<Button type="button" variant="outline" disabled={isStopping} onClick={() => { stopRef.current = true; setIsStopping(true); }}>
										<Square aria-hidden="true" className="size-4" />
										Stop and keep the text so far
									</Button>
								</div>
							)}
						</ToolPreviewFrame>
						<p className="sr-only" role="status">{transcriptionAnnouncement}</p>
						<p className="text-xs text-(--color-text-secondary)">The browser asks for the microphone only when you press Start recording. The recording stays in this tab and is gone when you close it.</p>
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
								readOnly={isTranscribing}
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
						{isMultilingual && (
							<ToolField label="Language spoken in the recording" fieldId="stt-language" hint="Whisper writes what it hears in this language. With the wrong one, the text is wrong too.">
								<Select value={language} onValueChange={setLanguage} disabled={isTranscribing}>
									<SelectTrigger id="stt-language" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{WHISPER_LANGUAGES.map(([code, name]) => (
											<SelectItem key={code} value={code}>{name}</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
						)}
						<div className="space-y-3 border-t border-(--color-border) pt-4">
							<ToolSectionTitle>How it works</ToolSectionTitle>
							<ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-(--color-text-secondary)">
								<li>Choose a model. Base suits most recordings; Small makes fewer mistakes but is slower.</li>
								<li>Download it once. Your browser caches the model.</li>
								<li>Record or add a file, then press Transcribe audio. Your recording is not uploaded.</li>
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

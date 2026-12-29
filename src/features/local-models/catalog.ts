export type LocalModelTask = "text-to-speech" | "speech-to-text";

export interface LocalSpeechModel {
	key: string;
	task: LocalModelTask;
	modelId: string;
	label: string;
	description: string;
	estimatedDownload: string;
	dtype?: "q8" | "fp32";
	device?: "wasm" | "webgpu";
}

export const LOCAL_TTS_MODELS: LocalSpeechModel[] = [
	{
		key: "kokoro-82m-q8-wasm",
		task: "text-to-speech",
		modelId: "onnx-community/Kokoro-82M-v1.0-ONNX",
		label: "Kokoro 82M · compact",
		description: "English voices in a compact quantized model for WebAssembly. Works on more devices and uses less memory.",
		estimatedDownload: "about 90 MB",
		dtype: "q8",
		device: "wasm",
	},
	{
		key: "kokoro-82m-fp32-webgpu",
		task: "text-to-speech",
		modelId: "onnx-community/Kokoro-82M-v1.0-ONNX",
		label: "Kokoro 82M · high quality",
		description: "English voices in full precision for WebGPU-capable browsers. Faster on supported graphics hardware.",
		estimatedDownload: "about 326 MB",
		dtype: "fp32",
		device: "webgpu",
	},
];

export const LOCAL_STT_MODELS: LocalSpeechModel[] = [
	{
		key: "whisper-base-multilingual",
		task: "speech-to-text",
		modelId: "Xenova/whisper-base",
		label: "Whisper Base · 99 languages",
		description: "The best first choice for English and other widely spoken European languages.",
		estimatedDownload: "about 80 MB",
		dtype: "q8",
	},
	{
		key: "whisper-small-multilingual",
		task: "speech-to-text",
		modelId: "Xenova/whisper-small",
		label: "Whisper Small · 99 languages",
		description: "Makes fewer mistakes, above all in Hindi and other languages Base struggles with. Takes three to four times as long.",
		estimatedDownload: "about 250 MB",
		dtype: "q8",
	},
	{
		key: "whisper-tiny-en",
		task: "speech-to-text",
		modelId: "Xenova/whisper-tiny.en",
		label: "Whisper Tiny · English",
		description: "The smallest download. Fine for a short, clear English note; it can invent sentences when the sound is unclear.",
		estimatedDownload: "about 40 MB",
		dtype: "q8",
	},
];

/** Request building and reporting for the three processing switches of a browser microphone track. */

export const PROCESSING_KEYS = ["echoCancellation", "noiseSuppression", "autoGainControl"] as const;
export type ProcessingKey = (typeof PROCESSING_KEYS)[number];
export type ProcessingChoice = Record<ProcessingKey, boolean>;

export const PROCESSING_LABELS: Record<ProcessingKey, string> = {
	echoCancellation: "Echo cancellation",
	noiseSuppression: "Noise suppression",
	autoGainControl: "Auto gain",
};

export function buildMicConstraints(choice: ProcessingChoice, deviceId?: string): MediaStreamConstraints {
	const audio: MediaTrackConstraints = {
		echoCancellation: choice.echoCancellation,
		noiseSuppression: choice.noiseSuppression,
		autoGainControl: choice.autoGainControl,
	};
	// Browser voice processing works on one channel. Asking for stereo at the same
	// time can switch the processing off, so only an unprocessed track asks for it.
	if (!PROCESSING_KEYS.some((key) => choice[key])) audio.channelCount = { ideal: 2 };
	if (deviceId) audio.deviceId = { exact: deviceId };
	return { audio };
}

export type AppliedState = "on" | "off" | "unreported";

/** Reads what the browser says it applied. Newer browsers may answer with a mode name instead of true. */
export function appliedState(settings: MediaTrackSettings | null, key: ProcessingKey): AppliedState {
	const value = settings ? (settings as Record<string, unknown>)[key] : undefined;
	if (value === undefined || value === null) return "unreported";
	return value === false ? "off" : "on";
}

export function processingSummary(settings: MediaTrackSettings | null): string {
	const on = PROCESSING_KEYS.filter((key) => appliedState(settings, key) === "on");
	if (on.length > 0) return `${on.map((key) => PROCESSING_LABELS[key].toLowerCase()).join(", ")} on`;
	return PROCESSING_KEYS.every((key) => appliedState(settings, key) === "off") ? "all processing off" : "processing not reported";
}

const RECORDING_TYPES = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"];

/** First recording format the browser supports; undefined lets it choose its own. */
export function pickRecordingType(isSupported: (type: string) => boolean): string | undefined {
	return RECORDING_TYPES.find(isSupported);
}

export interface CaptureProblem {
	title: string;
	steps: string[];
}

/** Why screen capture did not start, in words that say what to do. */
export function explainScreenFailure(name: string, message = "", platform = "other"): CaptureProblem {
	if (name === "Unsupported") {
		const instead: Record<string, string> = { ios: "Use Screen Recording in Control Centre instead. In Safari, web pages can record the screen from iOS 27 on.", android: "Browsers on Android do not let web pages record the screen. Use Screen record in the quick settings instead." };
		return {
			title: "This browser cannot record the screen",
			steps: instead[platform] ? [instead[platform], "On a computer, open this page in Chrome, Edge, Firefox or Safari."] : ["Open this page in a current version of Chrome, Edge, Firefox or Safari."],
		};
	}
	if (name === "InsecureContext") return { title: "This page was not loaded securely", steps: ["Change http:// to https:// in the address bar and load the page again."] };
	if (name === "NotAllowedError" && /system/i.test(message)) {
		return { title: "Your system does not let the browser record the screen", steps: [platform === "macos" ? "Open System Settings, Privacy & Security, Screen & System Audio Recording, and switch your browser on." : "Allow screen recording for the browser in your system settings.", "Restart the browser and press Start recording again."] };
	}
	if (name === "NotAllowedError" || name === "AbortError") return { title: "No screen was chosen", steps: ["Press Start recording again.", "Pick a tab, a window or the whole screen, then confirm with Share."] };
	if (name === "NotReadableError") return { title: "The browser could not read that window or screen", steps: ["Choose another window, or share the whole screen."] };
	return { title: "The recording could not start", steps: ["Press Start recording again.", message ? `The browser said: ${message}` : "If it fails again, restart the browser."] };
}

/** Bits per second that keep text sharp on a screen and faces clean on a camera, by picture size. */
export function captureBitRate(width: number, height: number, fps: number): number {
	const pixels = Math.max(1, width * height);
	return Math.round(Math.min(16_000_000, Math.max(1_500_000, pixels * 2.5 * (fps > 30 ? 1.5 : 1))));
}

export function captureName(kind: "screen" | "webcam", date: Date, extension: string): string {
	const two = (value: number) => String(value).padStart(2, "0");
	return `${kind}-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}-${two(date.getHours())}${two(date.getMinutes())}-${two(date.getSeconds())}.${extension}`;
}


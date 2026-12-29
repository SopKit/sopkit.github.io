/** Turns a camera start failure into a cause and steps the visitor can follow. */

export type Platform = "windows" | "macos" | "ios" | "android" | "chromeos" | "linux" | "other";

export interface CameraProblem {
	title: string;
	cause: string;
	steps: string[];
}

export interface CameraFailure {
	/** DOMException name, or "InsecureContext" / "Unsupported" for the checks made before asking. */
	name: string;
	message?: string;
	/** The constraint an OverconstrainedError names. */
	constraint?: string;
}

export function detectPlatform(userAgent: string, maxTouchPoints = 0): Platform {
	if (/android/i.test(userAgent)) return "android";
	if (/iphone|ipad|ipod/i.test(userAgent)) return "ios";
	// iPadOS asks for desktop sites and calls itself a Mac, but no Mac has a touch screen.
	if (/macintosh|mac os x/i.test(userAgent)) return maxTouchPoints > 1 ? "ios" : "macos";
	if (/windows/i.test(userAgent)) return "windows";
	if (/cros/i.test(userAgent)) return "chromeos";
	if (/linux|x11/i.test(userAgent)) return "linux";
	return "other";
}

/** Where each system keeps the switch that overrides every browser permission. */
export function systemCameraSetting(platform: Platform): string {
	switch (platform) {
		case "windows":
			return "In Windows 11 open Settings > Privacy & security > Camera and turn on Camera access and Let desktop apps access your camera. In Windows 10 the page is Settings > Privacy > Camera.";
		case "macos":
			return "On a Mac open System Settings > Privacy & Security > Camera, switch your browser on, then quit and reopen the browser.";
		case "ios":
			return "On iPhone or iPad open Settings > Privacy & Security > Camera and switch your browser on if it is listed.";
		case "android":
			return "On Android open Settings > Apps, choose your browser, then Permissions > Camera and allow it. Also check that a Camera access tile in quick settings is not switched off.";
		case "chromeos":
			return "On a Chromebook open Settings > Privacy and security and check that camera access is on.";
		default:
			return "Check your system's privacy settings for a camera switch and allow your browser there.";
	}
}

/** Programs that commonly hold the camera on each kind of device. */
function releaseCamera(platform: Platform): string {
	if (platform === "ios" || platform === "android") {
		return "Close other apps that use the camera, including a video call running in the background.";
	}
	return "Quit other programs that use the camera (Zoom, Teams, OBS, the system camera app) and close other tabs that show it.";
}

export function explainCameraFailure(failure: CameraFailure, platform: Platform): CameraProblem {
	switch (failure.name) {
		case "InsecureContext":
			return {
				title: "This page was not loaded securely",
				cause: "Browsers only offer the camera to pages opened over HTTPS or from localhost. On any other address the camera feature is missing, so no permission prompt can appear.",
				steps: ["Change http:// to https:// in the address bar and load the page again.", "If you opened a saved copy or a local network address, use the live site instead."],
			};
		case "Unsupported":
			return {
				title: "This browser has no camera access",
				cause: "The page is secure, but the browser does not provide getUserMedia. This is common in the small browsers built into chat and social apps.",
				steps: ["Open this page in Chrome, Edge, Firefox or Safari.", "If you came from a link inside another app, use its Open in browser option."],
			};
		case "NotAllowedError":
		case "PermissionDeniedError": {
			if (/system/i.test(failure.message ?? "")) {
				return {
					title: "The operating system is blocking your browser",
					cause: "You may have allowed the camera for this site, but the system-wide camera switch for this browser is off.",
					steps: [systemCameraSetting(platform), "Come back to this page and press Try again."],
				};
			}
			if (/dismiss/i.test(failure.message ?? "")) {
				return {
					title: "The permission prompt was closed",
					cause: "The prompt went away without an answer, so the camera stayed off. Nothing is blocked yet.",
					steps: ["Press Try again and choose Allow in the prompt."],
				};
			}
			return {
				title: "Camera permission was refused",
				cause: "Either this site is blocked in the browser, or the system does not let the browser use the camera.",
				steps: [
					"Open the site controls at the left end of the address bar, set Camera to Allow, then reload the page.",
					systemCameraSetting(platform),
					"On a work or school computer an administrator may have switched the camera off; only they can change that.",
				],
			};
		}
		case "NotFoundError":
		case "DevicesNotFoundError":
			return {
				title: "No camera was found",
				cause: "The browser asked the system for a camera and got none back. The fault is below the browser: cable, port, driver or a hardware switch.",
				steps: [
					platform === "ios" || platform === "android"
						? "Restart the phone and open its own camera app. If that fails too, the camera itself needs service."
						: "Unplug the camera and plug it straight into the computer, not through a hub, and try a second USB port.",
					platform === "windows"
						? "Open Device Manager and look under Cameras. If it is missing or marked with a warning, reinstall the driver from the laptop or camera maker."
						: "Check that the camera shows up in another program on this device.",
					"On a laptop, look for a camera key or a slider on the edge that disconnects the camera.",
				],
			};
		case "NotReadableError":
		case "TrackStartError":
			return {
				title: "The camera is there but would not start",
				cause: "Permission was given and the camera was found, then the system refused to open it. Another program holding the camera is the usual reason.",
				steps: [
					releaseCamera(platform),
					platform === "ios" || platform === "android" ? "Restart the phone if closing apps does not help." : "Unplug the camera for ten seconds and plug it back in, or restart the computer if it is built in.",
					"Press Try again.",
				],
			};
		case "OverconstrainedError":
		case "ConstraintNotSatisfiedError":
			return {
				title: "The camera cannot meet the request",
				cause: failure.constraint
					? `The camera rejected the "${failure.constraint}" setting. ${failure.constraint === "deviceId" ? "The camera you picked is no longer connected." : failure.constraint === "facingMode" ? "This device has no camera facing that way." : "It does not offer that size or rate."}`
					: "No connected camera offers what was asked for. The camera you picked may have been unplugged.",
				steps: ["Press Try again to start with whichever camera is available.", "Reconnect the camera if it is an external one, then pick it from the Camera list."],
			};
		case "AbortError":
			return {
				title: "The camera stopped while starting",
				cause: "Permission was fine and the camera was not reported as busy, but the system gave up on opening it.",
				steps: ["Press Try again.", releaseCamera(platform), "Restart the browser if it happens twice in a row."],
			};
		case "SecurityError":
			return {
				title: "Camera access is switched off for this page",
				cause: "A browser policy or an extension has disabled the camera here, so you were never asked.",
				steps: ["Try a private window with extensions off, or another browser.", "On a managed computer, ask the administrator whether cameras are blocked by policy."],
			};
		default:
			return {
				title: "The camera did not start",
				cause: failure.message ? `The browser reported: ${failure.message}` : "The browser gave no reason.",
				steps: ["Press Try again.", releaseCamera(platform), systemCameraSetting(platform)],
			};
	}
}

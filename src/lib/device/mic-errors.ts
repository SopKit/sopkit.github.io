/** Turns a failed getUserMedia call into a cause and steps the visitor can act on. */

export type Platform = "windows" | "mac" | "ios" | "android" | "other";

export interface MicErrorContext {
	/** window.isSecureContext */
	secure: boolean;
	/** navigator.mediaDevices.getUserMedia exists */
	supported: boolean;
	/** The page runs inside another site's frame. */
	framed?: boolean;
	/** DOMException.message; Chromium says there whether the system or the visitor refused. */
	message?: string;
	platform?: Platform;
}

export interface MicProblem {
	id: "insecure" | "unsupported" | "blocked" | "dismissed" | "system-blocked" | "not-found" | "busy" | "unavailable" | "interrupted" | "unknown";
	title: string;
	cause: string;
	steps: string[];
}

export function detectPlatform(userAgent: string): Platform {
	if (/iPhone|iPad|iPod/.test(userAgent)) return "ios";
	if (/Android/.test(userAgent)) return "android";
	if (/Windows/.test(userAgent)) return "windows";
	if (/Macintosh|Mac OS X/.test(userAgent)) return "mac";
	return "other";
}

function systemPermissionStep(platform: Platform | undefined): string {
	switch (platform) {
		case "windows":
			return "In Windows, open Settings, Privacy & security, Microphone. Turn on Microphone access and Let desktop apps access your microphone.";
		case "mac":
			return "On the Mac, open System Settings, Privacy & Security, Microphone and turn on the switch next to your browser. Then quit and reopen the browser.";
		case "ios":
			return "On iPhone or iPad, open Settings, find your browser in the app list and turn on Microphone.";
		case "android":
			return "On Android, open Settings, Apps, your browser, Permissions, and allow the microphone.";
		default:
			return "Open the privacy settings of your system and allow the browser to use the microphone.";
	}
}

/** Problems that make the request pointless. Null means it is worth asking. */
export function preflightProblem(ctx: Pick<MicErrorContext, "secure" | "supported">): MicProblem | null {
	if (!ctx.secure) {
		return {
			id: "insecure",
			title: "This page is not on a secure connection",
			cause: "Browsers only offer the microphone to pages loaded over https (or from localhost). No permission prompt will appear here.",
			steps: ["Check that the address starts with https:// and load the page again.", "If a proxy or a saved copy of the page is in use, open the original address instead."],
		};
	}
	if (!ctx.supported) {
		return {
			id: "unsupported",
			title: "This browser does not offer microphone access",
			cause: "The function that opens a microphone (getUserMedia) is missing. This is common in browsers built into chat and social apps.",
			steps: ["Open this page in Chrome, Edge, Firefox or Safari itself.", "If you already use one of them, update it."],
		};
	}
	return null;
}

export function explainMicError(name: string, ctx: MicErrorContext): MicProblem {
	const blockedBefore = preflightProblem(ctx);
	if (blockedBefore) return blockedBefore;
	const message = ctx.message ?? "";

	switch (name) {
		case "NotAllowedError":
		case "SecurityError":
		case "PermissionDeniedError": {
			if (/system/i.test(message)) {
				return {
					id: "system-blocked",
					title: "The system blocks the microphone for this browser",
					cause: "The site is allowed, but the operating system does not let the browser reach the microphone.",
					steps: [systemPermissionStep(ctx.platform), "Come back here and press Try again."],
				};
			}
			if (/dismiss/i.test(message)) {
				return {
					id: "dismissed",
					title: "The permission prompt was closed",
					cause: "The browser asked for the microphone and got no answer.",
					steps: ["Press Try again and choose Allow in the prompt."],
				};
			}
			return {
				id: "blocked",
				title: "Microphone access is blocked",
				cause: ctx.framed
					? "Permission was refused, or the site that embeds this tool does not pass microphone access on to it."
					: "Permission was refused for this site, now or on an earlier visit. The browser will not ask again by itself.",
				steps: [
					...(ctx.framed ? ["Open this tool in its own tab rather than inside another page."] : []),
					"Select the icon at the left of the address bar, open the site permissions and set Microphone to Allow.",
					systemPermissionStep(ctx.platform),
					"Reload the page and press Start mic test.",
				],
			};
		}
		case "NotFoundError":
		case "DevicesNotFoundError":
			return {
				id: "not-found",
				title: "No microphone found",
				cause: "The system reports no audio input. A desktop PC often has none until you plug in a headset or webcam.",
				steps: [
					"Plug the microphone in again, straight into the computer rather than through a hub.",
					"For Bluetooth, check that the headset is connected for calls and not only for music.",
					"Check that the input is not disabled in the sound settings, then press Try again.",
				],
			};
		case "NotReadableError":
		case "TrackStartError":
			return {
				id: "busy",
				title: "The microphone could not be opened",
				cause: "Permission is fine, but the system failed to start the device. Usually another program holds it, or its driver has stopped responding.",
				steps: [
					"Close programs that may be using the microphone, such as Zoom, Teams, Discord, OBS or a recorder.",
					"Unplug the microphone, wait a few seconds and plug it in again.",
					"Press Try again. If it still fails, restart the browser, then the computer.",
				],
			};
		case "OverconstrainedError":
			return {
				id: "unavailable",
				title: "That microphone is no longer available",
				cause: "The input chosen in the list was unplugged or changed since the list was read.",
				steps: ["Press Try again to use the system default input, then pick another one from the list."],
			};
		case "AbortError":
			return {
				id: "interrupted",
				title: "The microphone stopped before it could start",
				cause: "Permission was given and the device exists, but something in the system prevented its use.",
				steps: ["Press Try again.", "If it repeats, reconnect the microphone or restart the browser."],
			};
		default:
			return {
				id: "unknown",
				title: "The microphone did not start",
				cause: name ? `The browser reported ${name}${message ? `: ${message}` : ""}.` : "The browser gave no reason.",
				steps: ["Press Try again.", "If it repeats, open the page in another browser to see whether the fault follows the microphone."],
			};
	}
}

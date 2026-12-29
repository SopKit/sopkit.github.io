import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { getToolById } from "@/lib/tools";
import { DEVICE_TEST_GROUPS } from "@/data/device-test-groups";

export const metadata: Metadata = constructPageMetadata({
	title: "Device Tests — Mic, Webcam, Mouse, Screen | SopKit",
	description: "Test your microphone, webcam, speakers, controller, keyboard, mouse and screen in the browser. Each test shows measured values and what to fix.",
	pathname: "/device-tests",
});

const groups = DEVICE_TEST_GROUPS.map((group) => ({
	heading: group.heading,
	blurb: group.blurb,
	tools: group.toolIds.flatMap((id) => getToolById(id) ?? []),
}));

export default function DeviceTestsHub() {
	return (
		<HubPage
			title="Device Tests"
			description="Check whether a microphone, camera, speaker, controller, keyboard, mouse or screen really works, with measured values instead of a simple yes or no."
			route="/device-tests"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Device tests"
			guideTitle="Before you blame the hardware"
			guidePoints={[
				"Run the test in the same browser you use for calls or games. Permission is granted per browser and per site.",
				"Unplug and reconnect the device, then test again before you change drivers or settings.",
				"Try the device on a second computer or phone. If it fails there too, the device is the likely cause.",
				"Close other apps that may hold the camera or microphone, such as a meeting app left running in the background.",
			]}
			faqs={[
				{ question: "Is my voice or video sent anywhere?", answer: "No. The microphone and camera tests read the stream inside the page and stop it when you press stop or leave. Nothing is uploaded." },
				{ question: "Why does the browser ask for permission?", answer: "Browsers only open a microphone or camera after you allow it for the site. Without that permission no web page, including this one, can test the device." },
				{ question: "Can a browser test replace the maker's own tool?", answer: "It shows what the browser receives, which is what matters for web calls and browser games. Firmware updates, calibration and polling-rate settings still need the maker's software." },
			]}
		>
			<HubProse title="Which test to start with">
				<HubParagraph>
					If people cannot hear you in a call, start with the mic test: it shows the level the browser receives and
					names the reason when there is none. If you cannot hear them, the speaker test plays the left and right
					channels one at a time, so a dead or swapped side is obvious. For a black video tile, the webcam test reports
					the exact error and the resolution the camera delivers.
				</HubParagraph>
				<HubParagraph>
					For games, the gamepad tester measures stick drift and tells you the smallest dead zone that hides it, the
					mouse test lists the gap between clicks to catch a switch that double-clicks by itself, and the refresh rate
					test shows whether a 144 Hz screen is really running at 144 Hz.
				</HubParagraph>
			</HubProse>
		</HubPage>
	);
}

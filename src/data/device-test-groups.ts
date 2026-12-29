/**
 * Groups for the /device-tests hub. Pure data, so tests can check that every id
 * is a registry tool. The ids also form one related-tools cluster.
 */
export interface DeviceTestGroup {
	heading: string;
	blurb: string;
	toolIds: string[];
}

export const DEVICE_TEST_GROUPS: DeviceTestGroup[] = [
	{
		heading: "Sound and video",
		blurb: "For calls, recordings and streaming.",
		toolIds: ["mic-test", "speaker-test", "webcam-test"],
	},
	{
		heading: "Controllers, mice and keyboards",
		blurb: "Find drift, double clicks and dead keys.",
		toolIds: ["gamepad-tester", "mouse-test", "keyboard-tester", "cps-test", "reaction-time-test"],
	},
	{
		heading: "Screens",
		blurb: "Check pixels and the real refresh rate.",
		toolIds: ["dead-pixel-test", "refresh-rate-test", "what-is-my-screen-resolution"],
	},
];

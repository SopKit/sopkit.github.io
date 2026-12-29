import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Record a video with the camera of your laptop or phone and save it as a file. Allow the camera, press Start recording, talk, and press Stop. You see yourself while recording and can watch the clip before you download it.

## A minute of preparation

Light matters more than the camera. Sit facing a window or a lamp, never with the window behind you. Put the laptop on some books so that the lens is at eye level. Then look into the lens and not at your own picture, because that is what makes eye contact.

For the sound, distance counts. A headset or earphones with a microphone beat the built-in one, which picks up the room and the keyboard.

## Which settings to pick

1280 × 720 is right for messages, applications and homework, and small enough to send. 1920 × 1080 is worth it only if your camera really delivers it; many laptops stop at 720p and then you get the nearest size they have. The size that was recorded stands next to the finished clip.

30 frames per second is normal. In a dark room the camera may deliver fewer to catch more light, and the picture starts to smear. More light is the cure, not a higher number.

## Size of a clip

At 1280 × 720 the recorder aims for about 2.3 Mbps, which is some 17 MB per minute. A calm scene stays below that. At 1920 × 1080 it is about 39 MB. An email attachment of 25 MB therefore holds about 80 seconds at 720p; for more, share a link or compress the video.

## When the camera does not start

The page names the reason as far as the browser tells it:

- Access was refused: click the camera symbol in the address bar and allow it
- The camera is in use: close Zoom, Teams or another tab that shows it
- None was found: check the cable, the shutter in front of the lens and the camera key of the laptop

## Several takes

Every recording is added to a list under the camera. Record three, compare them and delete the bad ones. Pause lets you look at your notes without starting over. The clips live only in the open tab, so download the good one before you close it.`,
	features: [
		"Live picture while you record",
		"720p, 1080p or 480p, up to 60 frames per second",
		"Microphone on or off",
		"Pause, continue and any number of takes",
		"Keeps the screen awake during the recording",
		"Clear help when the camera is blocked or busy",
	],
	howToUse: {
		name: "How to record yourself with a webcam",
		steps: [
			{ name: "Choose the size", text: "Leave 1280 × 720 or pick another Picture size." },
			{ name: "Allow the camera", text: "Press Start recording and confirm the question of the browser." },
			{ name: "Record", text: "Wait a second before you speak and before you stop, so that nothing is cut off." },
			{ name: "Check and download", text: "Press Stop, play the take and press Download." },
		],
	},
	faqs: [
		{ question: "Is my video sent anywhere?", answer: "No. It is made and kept in your browser until you download it or close the tab." },
		{ question: "Why am I mirrored in the preview?", answer: "The live picture works like a mirror, which is easier to follow. The saved video is not mirrored, so writing reads the right way round." },
		{ question: "Can I use the back camera of my phone?", answer: "The browser picks the camera, usually the front one. In some browsers you can choose another in the permission dialog or the site settings." },
		{ question: "Can I blur my background?", answer: "Not on this page. Some systems do it for all programs, such as the camera effects of Windows 11 and macOS." },
		{ question: "How do I cut off the start and the end?", answer: "Download the clip and use Trim Video." },
	],
	seoDescription: "Record a video with your webcam or phone camera, with sound, pause and several takes. Watch it, then download it. Nothing is uploaded.",
};

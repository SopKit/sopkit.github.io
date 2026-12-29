import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Press Start camera and allow access: if your webcam works, you see yourself within a second or two, along with the picture size, the frame rate and the light level it is really producing. If it does not work, the page reads the error your browser returned and gives the fix for that error, not a general checklist. It works with built-in laptop cameras, USB webcams and phone cameras.

## What the camera checks tell you

The first three rows are filled in before you start. They show whether the browser can use a camera at all, whether one is connected, and whether this site already has permission. The other three need a live picture.

- Actual resolution is the size of the frames arriving, not the figure on the box.
- Measured frame rate counts the frames shown during the last three seconds.
- Average brightness is the mean of every sampled pixel on a scale from 0% (black) to 100% (white). Below 25% is marked too dark and above 75% too bright. Those cut-offs are ours. A separate warning appears when the middle of the picture is at least 25 points darker than the edges, which is what a window behind you does.

The figures update twice a second, so you can move a lamp and watch the brightness and frame rate respond.

## Why a good webcam can look bad on another test page

A page that simply asks for "a camera" often gets a small picture. In our check, Chrome handed over 640 × 480 from a camera capable of 3840 × 2160 because no size was requested. This page asks for 1920 × 1080 at 30 frames a second and then shows what came back. Video call apps make their own choice and often send less than the camera can do, so a sharp picture here and a soft one in a meeting points to the call or the connection, not the webcam.

## Reading the resolution test

Run resolution test asks for five sizes in turn, from 640 × 480 to 3840 × 2160, and measures the frames that arrive at each. Where the browser allows it, the test refuses scaled copies, so "Not offered" means the camera has no such mode of its own. A gap in the middle is normal: many cameras skip 2560 × 1440. Watch the frame rate column too. A camera may list a large size and deliver it at only a few frames a second, which makes it useless for calls.

## Worked example

We fed the page a flat mid-grey test clip, 640 × 480 at 15 frames a second. It showed 640 × 480 with the note "4:3, 0.3 megapixels, below HD", 15.0 fps marked low, and 50% brightness marked fine. The resolution test then listed VGA as delivered at 15.0 fps and the other four sizes as not offered. If your own camera shows that pattern, it is an old VGA model or a virtual camera, and no setting will make it sharper.

## When the camera does not start

- Permission refused: the site is blocked in the browser, or the system-wide camera switch is off. Windows keeps a separate switch called Let desktop apps access your camera, and browsers count as desktop apps.
- No camera found: the system itself sees no camera. Check the cable, the port, the driver, and any camera key or slider on a laptop.
- Camera would not start: it was found, but another program or tab usually has it. Quit Zoom, Teams or OBS fully; closing the window may leave them running.
- Almost black picture: the camera works, but a privacy shutter or lens cover is closed.

## Limits

The test cannot judge focus, colour accuracy or noise; look at the full-screen preview for those. The frame rate is counted from frames your screen shows, so it cannot exceed the screen's refresh rate. In dim rooms many cameras lengthen the exposure and slow down, so add light before you blame the hardware. The microphone is not tested or requested.`,
	features: [
		"Live preview with a Mirror preview switch and a full-screen view",
		"Shows the size of the frames that arrive, with aspect ratio, megapixels and the maximum the camera claims",
		"Frame rate counted from displayed frames over the last three seconds",
		"Resolution test that tries five sizes from 640 × 480 to 4K and times each one",
		"Brightness reading with too dark, fine, too bright and backlit verdicts",
		"Camera list for several webcams, plus a front and back button on phones",
		"A separate explanation and fix for each camera error, with the settings path for your system",
	],
	howToUse: {
		name: "How to test your webcam",
		steps: [
			{ name: "Start the camera", text: "Press Start camera and choose Allow when the browser asks. If it fails, follow the numbered steps that appear under the preview and press Try again." },
			{ name: "Pick the right camera", text: "If the wrong one opens, choose another from the Camera list. On a phone, use the Use back camera or Use front camera button." },
			{ name: "Read the camera checks", text: "Look at Actual resolution, Measured frame rate and Average brightness. A warning triangle marks anything worth fixing." },
			{ name: "Find the largest real size", text: "Press Run resolution test and wait about ten seconds while the preview changes size." },
			{ name: "Keep the result", text: "Press Copy report to paste the figures into a support message, or Save snapshot for a full-size PNG. Then press Stop camera." },
		],
	},
	faqs: [
		{ question: "How do I know if my webcam is working?", answer: "Press Start camera and allow access. If a moving picture appears and Measured frame rate shows a number, the camera, its driver and the browser permission all work." },
		{ question: "Why is my webcam showing a black screen?", answer: "If the page reports Black picture, frames are arriving but contain no light, so check for a closed privacy shutter, a lens cover or a camera key. If there is no picture at all, the error message under the preview names the cause." },
		{ question: "Why does it say the camera is in use or would not start?", answer: "On many computers only one program can hold the camera at a time. Quit other video apps completely, close other tabs that show the camera, and press Try again." },
		{ question: "Why is my frame rate lower than 30 fps?", answer: "Dim light is the usual cause, because the camera lengthens its exposure to gather more. Turn on a lamp and watch the figure; if it stays low, run the resolution test to see whether a smaller size is faster." },
		{ question: "Is my camera picture recorded or uploaded?", answer: "No. The preview, the measurements and the snapshot are made in your browser, and nothing is sent to a server. A snapshot is saved only when you press the button." },
		{ question: "Why is writing backwards in the preview?", answer: "The front camera preview is mirrored so that you move the way you expect. Turn off Mirror preview to see yourself as others do. Saved snapshots are never mirrored." },
		{ question: "Can I test the camera on my phone?", answer: "Yes. Open this page in Chrome or Safari and press Start camera. Held upright, a phone can send a tall picture such as 1080 × 1920, and the resolution test counts that as the same size." },
	],
	seoDescription: "Test your webcam or phone camera online: live preview, real resolution, frame rate and brightness, plus the exact fix when the camera will not start.",
};

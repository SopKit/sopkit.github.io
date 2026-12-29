import type { ManualToolContent } from "../../tool-manual-content";

// Written from WebcamPhotoTool.tsx. Tested in Chromium with its built-in test camera at 3840 x 2160.
// Camera access rules: developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
export const content: ManualToolContent = {
	whatItIs: `Take a still photo with your laptop, USB or phone camera and save it as a PNG, JPG or WebP file. You see yourself live before you press the shutter, a countdown gives you time to sit back, and each photo waits in a list until you download or delete it.

## The first time you press Turn on camera

The browser asks whether this site may use the camera. Nothing happens until you allow it. The picture then appears on the page and stays in the browser: there is no upload, and closing the tab discards any photo you have not saved.

Turn off camera releases the device, and the small light beside the lens should go out. If it stays on, another program is using the camera.

## Mirrored or not

People are used to seeing themselves in a mirror, so a live picture that is the right way round feels odd. Switch on Mirror the picture and both the preview and the saved photo are flipped. Leave it off when writing matters, because a badge, a book cover or a T-shirt would come out backwards.

## Getting a sharper picture

- Choose the largest picture size. A laptop camera usually gives 1280 by 720 or 1920 by 1080, which is one or two megapixels. A phone is far better.
- Face a window. A window behind you turns your face dark.
- Raise the laptop so that the lens is at eye height.
- Wipe the lens. A greasy laptop camera makes everything look foggy.
- Use the 3 or 5 second countdown, since pressing the trackpad shakes the screen.

The size next to each photo is the size the camera really delivered. If you ask for 1080p and the camera stops at 720p, you get 720p, never an enlarged copy.

## If the picture stays black or an error appears

- Blocked: the permission was refused earlier. Click the icon at the left end of the address bar, allow the camera, and reload.
- In use: on Windows especially, a video call can hold the camera for itself. Close it and try again.
- Nothing found: look for a privacy shutter over the lens or a camera key on the keyboard.
- Work computers: an administrator may have switched the camera off for all websites, and no page can change that.

## Is it good enough for an ID photo?

For a staff badge, a club card or a profile picture, usually yes. Passport and visa offices set rules for head size, background and lighting, and a wide laptop lens held close makes the nose look larger. Read the official rules first, and use a phone held at arm's length or further if you can.`,
	features: [
		"Live preview before you take the picture",
		"Countdown of 3, 5 or 10 seconds that you can cancel",
		"Choice of camera when more than one is connected",
		"Up to the full resolution the camera offers",
		"PNG, JPG or WebP",
		"Mirroring you can switch on or off",
		"Several shots kept side by side until you pick one",
	],
	howToUse: { name: "Take a photo with your webcam", steps: [
		{ name: "Turn on the camera", text: "Press Turn on camera and choose Allow in the browser's question." },
		{ name: "Set it up", text: "Pick the camera, picture size, file format and countdown. Decide whether to mirror." },
		{ name: "Take the photo", text: "Press Take photo and look at the lens, not at the screen." },
		{ name: "Keep the best one", text: "Press Download under the photo you like, then Turn off camera." },
	] },
	faqs: [
		{ question: "Can the website see me?", answer: "No. The video goes from your camera to this page inside your browser and is not sent anywhere." },
		{ question: "Why is my photo grainy?", answer: "There is too little light. The small sensor in a laptop brightens the picture electronically, which adds specks. Face a window or a lamp." },
		{ question: "Does it work with the rear lens of a phone?", answer: "Yes. After you allow access, choose it from the Camera list." },
		{ question: "Can it record video?", answer: "No, only stills. Use the webcam recorder for video." },
		{ question: "Which format should I choose?", answer: "JPG for upload forms and email, because every site accepts it. PNG keeps every detail in a larger file." },
	],
	seoDescription: "Take a photo with your laptop, USB or phone camera and save it as PNG, JPG or WebP. Live preview, countdown and mirror option, with no upload.",
};

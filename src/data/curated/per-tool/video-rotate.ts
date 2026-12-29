import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a video that was filmed sideways or upside down, or mirror it, and save it so that every player shows it the right way up. Enter 90 for a quarter turn clockwise, press Rotate video and download it.

## Which number to enter

- The top of the scene points to the left: 90
- The top points to the right: 270, or −90
- Everything stands on its head: 180
- The horizon is a bit crooked: a small number, such as 1.5 or −2

With 90 and 270 the sides change places. A 640 × 360 clip came out at 360 × 640, and the red mark in its top left corner was at the top right, as it should be after a clockwise turn.

## Why the same file is upright on one device and sideways on another

Phones do not turn the pixels when you hold them upright. They store the picture lying down and add a note that says "turn this by 90 degrees". Most players follow the note. Some editors, websites and televisions ignore it.

This page follows the note while reading and then writes really turned pixels without any note. If a video looks right on your phone but wrong elsewhere, it needs no turn at all, only that rewriting. Run it through Resize Video at its full size, or through Crop Video if you want another shape as well.

## Small angles

Straightening by 2 degrees makes a slightly larger picture with thin black wedges at the corners, because a tilted rectangle needs more room. Crop the result afterwards to get rid of them.

## Mirror and flip

Mirror left and right swaps the sides. Front cameras often save the picture mirrored, and then writing on a shirt or a sign reads backwards; one more mirror repairs that. Flip upside down swaps top and bottom only, which is not the same as 180 degrees: text stays mirrored. To mirror without turning, set the angle to 0.

## Can it be done without encoding?

Yes, by changing only the note in the file. Desktop programs do that in a second and without loss, but the players that ignored the note before will ignore it again. The pixels are turned here, which costs a little quality and as much time as the video lasts, but works everywhere.`,
	features: [
		"Any angle from −360 to 360 degrees",
		"Mirror and upside-down switches, alone or together with a turn",
		"Turns the pixels themselves, so all players agree",
		"Understands the rotation note of phone videos",
		"Swaps width and height on quarter turns",
		"Keeps the sound in step",
	],
	howToUse: {
		name: "How to rotate a video",
		steps: [
			{ name: "Add the video", text: "Drop the file that shows the wrong way up." },
			{ name: "Enter the angle", text: "90 turns clockwise by a quarter. Use −90 for the other direction." },
			{ name: "Mirror if needed", text: "Switch on Mirror left and right or Flip upside down." },
			{ name: "Run and check", text: "Press Rotate video and look at the result. If it now lies on the other side, use 270 instead of 90." },
		],
	},
	faqs: [
		{ question: "How do I turn a landscape video into a portrait one?", answer: "Rotating only lays the picture on its side. To fill an upright screen you have to crop to 9:16." },
		{ question: "Is a rotated video still HD?", answer: "Yes. 1920 × 1080 becomes 1080 × 1920, with the same number of pixels." },
		{ question: "Can I rotate only a part of the video?", answer: "Trim the parts, rotate the one that needs it and join them again. The joined video has the size of the first clip." },
		{ question: "Why do I see black corners?", answer: "The angle is not a multiple of 90. The corners are outside the tilted picture and stay black." },
		{ question: "Will WhatsApp keep the new direction?", answer: "Yes, because it is part of the picture now and not a note in the file." },
	],
	seoDescription: "Rotate a sideways or upside-down video by 90, 180 or any angle, or mirror it. The pixels are turned, so every player shows it upright.",
};

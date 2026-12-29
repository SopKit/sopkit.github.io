import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Swap the sound of a video for a music track, a voice-over or a cleaned-up recording. Add the video and the new audio, press Replace audio, and save the video with its new sound.

## What happens to the old sound

It is gone completely. The page does not mix the two, so the original voices will not be heard under the music. If you want both, mix them first: take the sound out with Extract Audio, combine it with your music in an audio editor, and bring the mix back here.

## When the lengths differ

The picture decides how long the video is.

- Audio longer than the video: its end is not used
- Audio shorter: the rest of the video is silent
- Audio shorter, with Repeat the audio until the video ends: it starts again from the beginning

A six-second clip with a track of four seconds showed all of it. Without repeating, the sound stopped after 4.00 seconds and the file still ran for the full six. With repeating, the first two seconds of the track followed again without a pause.

The page tells you which of the three cases applied. A song that breaks off in the middle sounds unfinished, so shorten it to the length of the video and give it a fade out before you add it.

## Voice-over that has to match

The new sound begins with the first frame. If you recorded a cleaned version of the original sound, it has to have the same start. When it runs early, add the missing time as silence with the audio joiner; when it runs late, trim its beginning.

Lip movement shows a mismatch from about a twentieth of a second. Check a word with p, b or m, where the mouth closes.

## Volume

100 leaves the track as it is. Finished music is loud, and next to other videos 60 to 70 is often pleasant. Above 100 a loud song will distort, while a quiet voice recording can take 150 without harm.

## Rights

Platforms recognise popular songs even in short clips and may mute the video. For something you publish, use your own music or a track whose licence allows it. The YouTube Audio Library has free ones.`,
	features: [
		"Takes MP3, WAV, M4A, OGG, FLAC, or the sound of another video",
		"Repeats a short track to the end on request",
		"Volume from 0 to 200%",
		"Tells you when the track was cut, repeated or too short",
		"New sound starts exactly with the first picture",
		"Adds sound to silent videos as well",
	],
	howToUse: {
		name: "How to replace the audio of a video",
		steps: [
			{ name: "Add the video", text: "Drop it on the box Video." },
			{ name: "Add the sound", text: "Drop the track on the box New audio." },
			{ name: "Set repeat and volume", text: "Switch on Repeat the audio if the track is short, and lower the volume for background music." },
			{ name: "Replace", text: "Press Replace audio. When it is done, watch the start and the end." },
		],
	},
	faqs: [
		{ question: "Can I add music and keep the voices?", answer: "Not in this tool, which replaces everything. Mix voice and music into one file first." },
		{ question: "How do I start the music later?", answer: "Join a piece of silence and the song with Audio Joiner, then use the result as New audio." },
		{ question: "Can I use the sound of another video?", answer: "Yes. Choose that video under New audio and only its sound is taken." },
		{ question: "How do I just remove the sound?", answer: "Mute Video does that in one step." },
		{ question: "Does the picture lose quality?", answer: "Slightly, as it is recorded again at the bit rate of the original. Raise the bit rate if you see blocks in fast scenes." },
	],
	seoDescription: "Replace the sound of a video with music, a voice-over or a cleaned recording. Repeat short tracks, set the volume and save the new video.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter a speed, press Change speed, and the recording plays faster or slower while voices and notes stay at the same pitch. 1.25 makes a 60-minute lecture last 48 minutes; 0.5 stretches a guitar solo to twice its length.

## The number to enter

Speed is how fast the result plays, so the new length is the old length divided by it.

- 0.5: twice as long, good for copying a melody by ear
- 0.75: a third longer, often enough for dictation or language practice
- 1.25: a fifth shorter, comfortable for most speech
- 1.5: a third shorter, still clear if the speaker is not hurried
- 2: half as long

To hit an exact length, divide the old length by the one you need. A 95-second clip that has to fit into 90 seconds needs 95 ÷ 90 = 1.06.

## Music or speech

Changing speed without changing pitch means cutting the sound into short overlapping pieces and laying them closer together or further apart. The two choices under Sound type do this differently.

Speech only looks for places where the voice wave lines up, and joins the pieces there. Consonants stay crisp. It suits one speaker, and it is the faster of the two: a four-minute stereo file took about 2.5 seconds.

Music or mixed sound splits every piece into its frequencies and lines each of them up. Chords and several instruments stay clean, which the speech method cannot do. The same file took around 10 seconds. The price is that drum hits become a little softer, and you hear this most below about 0.7.

## Measured result

The test file was 10 seconds long, with 440 Hz on the left and 1,000 Hz on the right. At 1.25 the result was 8.0000 seconds with 440.00 and 1,000.00 Hz. At 0.5 with the speech method it was 20.0000 seconds with 439.90 and 999.78 Hz. Our tests allow a pitch error of 2 cents, or 2 hundredths of a semitone. Trained listeners begin to notice at about 5.

## Where it stops working well

Small changes are hard to hear. From 0.8 to 1.3 most recordings sound natural. Far outside that range, smearing on slow music and swallowed syllables on fast speech are to be expected from any method.

If you want the old tape effect, where faster also means higher, Change Audio Speed does that. To move the pitch and keep the length, use Pitch Shifter. Up to about 75 minutes of stereo fit in memory, and less when you slow the file down: at 0.5 the limit is about 37 minutes. An hour at 1.25 took just under three minutes on our test computer.`,
	features: [
		"Speeds from 0.25 to 4 in steps of 0.01",
		"Pitch held within 2 cents in our tests",
		"Separate methods for music and for speech",
		"Left and right are processed together, so the stereo picture stays put",
		"Opens audio files and the sound of videos",
		"Saves WAV, or MP3 at 192 kbps",
	],
	howToUse: {
		name: "How to change audio speed without changing pitch",
		steps: [
			{ name: "Open the recording", text: "Drop a file under Audio or video file." },
			{ name: "Enter the speed", text: "Type a value under Speed, such as 1.25 for faster or 0.75 for slower." },
			{ name: "Pick the sound type", text: "Choose Speech only for one voice, or leave Music or mixed sound." },
			{ name: "Change and listen", text: "Press Change speed. The result shows the old and the new length and has a player." },
		],
	},
	faqs: [
		{ question: "How much time does 1.5× save?", answer: "A third. An hour becomes 40 minutes." },
		{ question: "Does a slower version lose quality?", answer: "A little, because the added time has to be filled with repeated or stretched sound. Down to about 0.8 it is hard to notice; at 0.5 music sounds slightly blurred." },
		{ question: "How do I convert a BPM value into a speed?", answer: "Divide the tempo you want by the tempo of the song. From 120 to 128 BPM is 128 ÷ 120 = 1.07." },
		{ question: "Can I speed up only one part of a file?", answer: "No, the speed applies to the whole file. Cut the part out first and join the pieces afterwards." },
		{ question: "Why does my voice sound doubled?", answer: "This can happen with the music method on a single voice. Run it again with Speech only." },
	],
	seoDescription: "Speed up or slow down music, lectures and voice notes without changing the pitch. Enter a speed from 0.25 to 4 and save the result as WAV or MP3.",
};

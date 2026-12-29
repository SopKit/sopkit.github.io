import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Draw a spectrogram of a sound file: time runs from left to right, pitch from bottom to top, and bright colours mark strong frequencies. You get a labelled PNG and the strongest frequency as a number.

## Reading the picture

- A horizontal line is a steady tone, such as mains hum or a whistle
- Lines stacked at equal distances are one note with its overtones
- A vertical streak is something short: a click, a drum, a consonant
- A cloud without lines is noise, such as wind, an "s" or applause
- A sharp ceiling with black above it shows where the sound was cut off

The last point is the reason many people come here. MP3 encoders usually drop everything above a limit that falls with the bit rate. If a FLAC or WAV shows a hard edge near 16,000 Hz, it was probably made from a low-rate MP3.

## Detail is a trade

A spectrogram cannot be sharp in both directions. With Balanced, each column looks at 2,048 samples, which is 46 ms of a CD-quality file, and neighbouring rows are 21.5 Hz apart. Finer pitch takes four times as many samples and tells notes apart that lie 5.4 Hz from each other, but smears drums. Finer time does the reverse and is the choice for clicks and fast speech.

## Example

A file with four tones of 300, 600, 900 and 1,200 Hz, one second each, gives a staircase with four steps. Zoomed in with Highest frequency shown at 2,000 and Finer pitch, the steps are thin lines at the right heights. Between them stand short vertical streaks, because a tone that changes suddenly contains a click.

## Settings that matter

Set Highest frequency shown to 4,000 for speech or 8,000 for birdsong, since the default uses the whole range and squeezes the interesting part into the lowest quarter. The Logarithmic scale gives every octave the same height and suits music.

Quietest level shown sets the point that is painted black. Move it from −90 to −60 to hide background noise, or to −120 to look for faint sounds.

Stereo and surround files are mixed to one channel first. The strongest frequency is that of the whole part you chose, so for the pitch of a single note, set Start and End around it.`,
	features: [
		"PNG with time and frequency scales, 1,090 pixels wide",
		"Linear or logarithmic frequency axis",
		"Three analysis windows: 512, 2,048 and 8,192 samples",
		"Zoom by time range and by highest frequency",
		"Adjustable floor from −140 to −30 dB",
		"Strongest frequency, refined between two rows",
	],
	howToUse: {
		name: "How to make a spectrogram",
		steps: [
			{ name: "Open a recording", text: "Any sound or video that your browser can play." },
			{ name: "Limit the view", text: "Enter Start and End for a part, and a value under Highest frequency shown." },
			{ name: "Choose the detail", text: "Stay with Balanced at first. Switch when either the pitch or the timing looks blurred." },
			{ name: "Draw", text: "Press Draw spectrogram, then download the image or change a setting and draw again." },
		],
	},
	faqs: [
		{ question: "Can a spectrogram show whether a FLAC is fake?", answer: "It gives a strong hint. A hard edge at 16 or 19 kHz with nothing above points to a former MP3, but quiet old recordings can look similar." },
		{ question: "Why is the upper half of my picture black?", answer: "There is little energy up there in most speech and music. Lower Highest frequency shown, or lower the quietest level." },
		{ question: "How do I find the frequency of a hum?", answer: "Choose a part without speech, set the top to 500 Hz and use Finer pitch. Mains hum sits at 50 or 60 Hz and its multiples." },
		{ question: "What does the dB value refer to?", answer: "0 dB is a sine tone at full scale. A tone 60 dB below that has a thousandth of its height." },
		{ question: "How long can the recording be?", answer: "The image always has 1,000 columns, so an hour fits but shows little. Look at half a minute at a time for detail." },
	],
	seoDescription: "Turn an audio file into a labelled spectrogram image. Set the time range, top frequency and detail, and read the strongest frequency in hertz.",
};

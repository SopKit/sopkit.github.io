import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `One hertz is one cycle per second. Multiply hertz by 60 to get revolutions or beats per minute, and divide 1 by the hertz to get the time one cycle takes. 60 Hz is 3,600 rpm and 16.66667 ms.

Those are three questions people bring to a frequency converter, so this one answers all of them at once: other prefixes (kHz, MHz, GHz), per-minute rates, and the period in seconds, milliseconds, microseconds or nanoseconds.

## Screen refresh and frame time

- 60 Hz leaves 16.67 ms for each frame.
- 120 Hz leaves 8.33 ms.
- 144 Hz leaves 6.94 ms.
- 240 Hz leaves 4.17 ms.

The gain shrinks as the number grows. Going from 60 to 120 Hz saves 8.33 ms a frame, and going from 120 to 240 Hz saves half of that.

## Beats per minute

RPM and BPM are the same arithmetic, so they share a row. A song at 120 BPM has a beat every 500 ms. Enter 120 with From on Per minute (RPM, BPM), read the period in milliseconds, and you have the delay time for an echo on every beat. Halve it for eighth notes.

## Motor speed

A two-pole motor on a 50 Hz supply has a field that turns at 3,000 rpm, and on 60 Hz at 3,600 rpm. Four poles halve both numbers. The shaft of an ordinary induction motor runs a few percent slower than its field, which is why a nameplate says 1,440 or 2,900 instead of a round figure. The converter gives the field speed for two poles, not the slip.

## Radians per second

Filter and vibration formulas use angular frequency, ω, which is 2π times the frequency. 50 Hz is 314.1593 rad/s. Leaving out the 2π gives a cutoff frequency that is wrong by a factor of about 6.3.

## Limits

A frequency of 0 has no period, and the page says so instead of printing infinity. It does not work out wavelength, because that depends on whether the wave is light, radio or sound.`,
	features: [
		"Hz, kHz, MHz and GHz in one list",
		"Per-minute rate that serves both RPM and BPM",
		"Period in s, ms, µs and ns, in both directions",
		"Angular frequency in radians per second",
		"Clear message for 0 Hz, where no period exists",
	],
	howToUse: {
		name: "How to convert hertz, RPM and milliseconds",
		steps: [
			{ name: "Type the number", text: "Enter the frequency, speed or period in Value." },
			{ name: "Say what it is", text: "Set From to Hertz, Per minute (RPM, BPM), one of the periods, or another unit." },
			{ name: "Choose the answer", text: "Set To, or choose a row in the list. Period in milliseconds is the one for frame time and beat length." },
		],
	},
	faqs: [
		{ question: "How do I convert Hz to RPM?", answer: "Multiply by 60. 50 Hz is 3,000 rpm." },
		{ question: "How many milliseconds is 144 Hz?", answer: "About 6.94 ms per cycle: 1,000 divided by 144." },
		{ question: "How do I get BPM from milliseconds?", answer: "Divide 60,000 by the milliseconds between beats. 500 ms is 120 BPM. Here, set From to Period in milliseconds and read the per-minute row." },
		{ question: "Is 1 GHz equal to 1,000 MHz?", answer: "Yes. Each step from Hz to kHz, MHz and GHz is a factor of 1,000. Frequencies never use 1,024." },
		{ question: "What is the period of a 2.4 GHz signal?", answer: "About 0.4166667 nanoseconds." },
		{ question: "Are hertz and rad/s the same?", answer: "No. One cycle is 2π radians, so 1 Hz is about 6.283185 rad/s." },
	],
	seoDescription: "Convert Hz to RPM or BPM, to a period in ms, or to kHz, MHz, GHz and rad/s. 60 Hz is 3,600 rpm and 16.67 ms a cycle. All units update together.",
};

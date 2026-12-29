import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter a version and get the next patch, minor, major and prerelease number by the rules of Semantic Versioning. It can also tell whether the version fits an npm range such as ^1.2.0.

## Which number to raise

- Patch, 1.4.2 to 1.4.3: you repaired something and nobody has to change their code
- Minor, 1.4.2 to 1.5.0: you added something, and the old calls still work
- Major, 1.4.2 to 2.0.0: something that worked before works differently or is gone

The numbers behind the raised one go back to zero. 1.9.0 is followed by 1.10.0 and not by 2.0.0, because these are three whole numbers and not one decimal.

## Prereleases have their own order

1.2.3-beta.1 comes before 1.2.3. So its next patch version is 1.2.3 itself: the beta was a step on the way there. The next prerelease is 1.2.3-beta.2, the next minor version is 1.3.0. Counting starts at beta.0 when a normal version gets its first prerelease, as npm version prerelease does.

## Ranges, and why a beta does not fit

^1.2.0 allows everything from 1.2.0 up to but not including 2.0.0. ~1.2.0 allows only new patches. 1.2.3-beta.1 lies between those numbers and still does not fit ^1.2.0. npm leaves prereleases out unless the range names one for the same three numbers, for example ^1.2.3-beta.0. This surprises many people who wonder why their beta is never installed.

For 0.x versions the caret is stricter: ^0.2.3 stays below 0.3.0, since everything may still change before 1.0.0.`,
	features: [
		"Shows all four steps at once",
		"Handles prerelease names such as alpha, beta and rc",
		"Checks a version against an npm range",
		"Follows Semantic Versioning 2.0.0",
		"Refuses numbers that are not valid, such as 1.02.3",
	],
	howToUse: {
		name: "How to find the next version",
		steps: [
			{ name: "Enter the version", text: "Type the current number, for example 1.4.2." },
			{ name: "Choose the step", text: "Set Raise, and a Prerelease name if you need one." },
			{ name: "Check a range", text: "Fill in the npm range of a project that uses your package." },
			{ name: "Run it", text: "The first line shows the answer, the list below it all other steps." },
		],
	},
	faqs: [
		{ question: "What comes after 1.9.9?", answer: "1.9.10 for a patch, 1.10.0 for a minor and 2.0.0 for a major version." },
		{ question: "What does the caret mean in package.json?", answer: "^1.4.2 accepts newer minor and patch versions, but no 2.0.0." },
		{ question: "Is a leading v part of the version?", answer: "No. v1.2.3 is a common name for a Git tag, and the version in it is 1.2.3." },
		{ question: "Is adding a required parameter a major change?", answer: "Yes. Existing calls would fail." },
	],
	seoDescription: "Find the next patch, minor, major or prerelease version by the semver rules and check it against an npm range such as ^1.2.0, with the reasons explained.",
};

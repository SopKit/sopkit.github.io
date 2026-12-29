import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Take a version number apart. 1.2.3-beta.1+build.8 has major 1, minor 2, patch 3, the prerelease beta.1 and the build note build.8, and the tool says whether it counts as a stable release.

## The parts

The three numbers in front are required. Behind a hyphen can stand a prerelease, made of parts with dots between them. Behind a plus sign can stand build information, such as a date or the hash of a commit.

The build part has no influence on the order. 1.0.0+a and 1.0.0+b are equal, and package registries treat them as the same version.

## What makes a version invalid

- 1.2 has only two numbers
- 01.2.3 begins with a zero that is not allowed
- 1.2.3-beta..1 has an empty part between two dots
- 1.2.3-beta_1 contains an underscore, though only letters, digits and hyphens may stand there

Many programs do not follow this standard and are not wrong because of it. Ubuntu 24.04, Windows 11 24H2 or Python 3.14.0rc1 have schemes of their own.

## The order of prereleases

From low to high: 1.0.0-alpha, 1.0.0-alpha.1, 1.0.0-beta, 1.0.0-beta.2, 1.0.0-beta.11, 1.0.0-rc.1, 1.0.0. Parts that are numbers are compared as numbers, so beta.11 is newer than beta.2. If you write beta11 without a dot, the whole part is text, and then beta11 comes before beta2. That is the reason for the dot.

A version that begins with 0 says that the interface may change at any time. The parser calls a version stable from 1.0.0 on and without a prerelease.`,
	features: [
		"Splits a version into its five parts",
		"Says whether it is a stable release",
		"Refuses what does not follow the standard, such as 01.2.3 or beta..1",
		"Accepts a v in front, as in Git tags",
		"Result as JSON for use in a script",
	],
	howToUse: {
		name: "How to parse a version",
		steps: [
			{ name: "Enter the version", text: "Type or paste it, for example 2.0.0-rc.1." },
			{ name: "Run it", text: "Press Run Semver Parser." },
			{ name: "Read the parts", text: "prerelease and build are null if they are missing." },
			{ name: "Go on", text: "Use the semver calculator to get the next number." },
		],
	},
	faqs: [
		{ question: "Is 1.0.0-beta stable?", answer: "No. Everything with a prerelease part comes before the finished version." },
		{ question: "What is build metadata for?", answer: "To say where a file came from, for example +20261230.a1b2c3d. It never decides which version is newer." },
		{ question: "Can I compare two versions here?", answer: "Not on this page. The rules for the order are explained above." },
		{ question: "Is \"latest\" a version?", answer: "No. It is a tag in a registry that points to a version." },
	],
	seoDescription: "Split a version such as 1.2.3-beta.1+build.8 into major, minor, patch, prerelease and build, see if it is stable and learn why a number is invalid.",
};

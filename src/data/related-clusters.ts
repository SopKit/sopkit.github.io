import { DEVICE_TEST_GROUPS } from "./device-test-groups";

/**
 * Hand-picked groups of tools that people use for the same job. On a tool page
 * the other members of its cluster are listed first under related tools; the
 * category neighbours fill the remaining places. Order inside a cluster is the
 * order shown.
 */
export const RELATED_CLUSTERS: readonly (readonly string[])[] = [
	DEVICE_TEST_GROUPS.flatMap((group) => group.toolIds),
	["swp-calculator", "lumpsum-calculator", "sip-calculator", "step-up-sip-calculator", "cagr-calculator", "ppf-calculator", "fd-calculator-india"],
	["final-grade-calculator", "grade-calculator", "required-marks-calculator", "gpa-to-4-scale-converter", "cgpa-to-percentage-calculator", "sgpa-calculator"],
	["concrete-calculator", "brick-calculator", "tile-calculator", "paint-calculator", "area-converter", "volume-converter"],
	["heic-to-pdf", "heic-converter", "image-to-pdf", "pdf-merger", "pdf-compressor", "jpg-to-pdf-exam-forms"],
	["epub-to-pdf", "word-to-pdf", "html-to-pdf", "markdown-to-pdf", "text-to-pdf", "pdf-to-text"],
	["signature-generator", "signature-extractor", "signature-resizer-under-20kb", "pdf-sign", "remove-white-background", "photo-name-date-editor"],
	["coin-flip", "dice-roller", "random-picker", "random-number", "random-team-maker", "random-color"],
	["hindi-typing-test", "typing-speed-test", "hindi-typing-tool", "kruti-dev-to-unicode", "unicode-to-kruti-dev", "keyboard-tester"],
	["caesar-cipher", "rot13", "morse-code", "text-to-binary-converter", "base64-tool", "encrypt-text"],
	["nato-phonetic-alphabet", "morse-code", "text-to-speech", "caesar-cipher", "phone-number-parser", "text-reverser"],
	["online-notepad", "word-counter", "markdown-editor", "text-compare", "find-replace", "text-cleaner"],
	["teleprompter", "webcam-recorder", "screen-recorder", "text-to-speech", "word-counter", "mic-test"],
];

export function getClusterMates(toolId: string): string[] {
	const mates = new Set<string>();
	for (const cluster of RELATED_CLUSTERS) {
		if (cluster.includes(toolId)) for (const id of cluster) if (id !== toolId) mates.add(id);
	}
	return [...mates];
}

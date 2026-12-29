import { DATE_TIME_TOOL_GROUPS } from "./date-time-tool-groups";
import { DEVICE_TEST_GROUPS } from "./device-test-groups";
import { UNIT_CONVERTER_GROUPS } from "./unit-converter-groups";

/**
 * Hand-picked groups of tools that people use for the same job. On a tool page
 * the other members of its cluster are listed first under related tools; the
 * category neighbours fill the remaining places. The list starts with the entry
 * after the tool itself and wraps around, so long clusters link all members.
 */
export const RELATED_CLUSTERS: readonly (readonly string[])[] = [
	DEVICE_TEST_GROUPS.flatMap((group) => group.toolIds),
	DATE_TIME_TOOL_GROUPS.flatMap((group) => group.toolIds),
	...UNIT_CONVERTER_GROUPS.filter((group) => group.toolIds.length > 2).map((group) => group.toolIds),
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
	["online-notepad", "word-counter", "online-markdown-editor", "text-compare", "find-replace", "text-cleaner"],
	["teleprompter", "webcam-recorder", "screen-recorder", "text-to-speech", "mic-test"],
];

/**
 * One-way links from pages that already get visitors to tools that need links.
 * Each entry is a next step a visitor of the first tool plausibly wants. These
 * always get a place in the related tools, whatever else is listed.
 */
export const DIRECTED_LINKS: Readonly<Record<string, readonly string[]>> = {
	// Text
	"readability-score": ["word-counter", "resume-ats-score-checker"],
	"line-sorter": ["word-counter", "resume-ats-score-checker"],
	"character-counter": ["typing-speed-test", "online-notepad"],
	"word-counter": ["speech-to-text", "online-notepad", "teleprompter"],
	"keyword-density-checker": ["resume-ats-score-checker"],
	"markdown-to-html": ["mermaid-diagram-editor"],
	"text-reverser": ["caesar-cipher"],
	"text-to-speech": ["teleprompter"],
	teleprompter: ["word-counter"],
	// Data and developer
	"json-validator": ["json-formatter"],
	"json-viewer": ["json-formatter"],
	"json-minify": ["json-formatter"],
	"file-inspector": ["3d-model-viewer"],
	"sequence-diagram-generator": ["mermaid-diagram-editor"],
	"number-base-converter": ["roman-numerals-converter"],
	"base64-tool": ["caesar-cipher"],
	// Images and PDF
	"image-border": ["image-resizer"],
	"dpi-calculator": ["image-resizer", "image-dpi-converter"],
	"aspect-ratio": ["image-resizer"],
	"image-compressor": ["heic-converter", "background-remover", "image-dpi-converter"],
	"image-converter": ["heic-converter", "heic-to-pdf"],
	"heic-converter": ["heic-to-pdf"],
	"document-scanner": ["image-ocr"],
	"image-ocr": ["pdf-ocr-searchable", "document-scanner", "qr-code-reader"],
	"image-auto-trim": ["background-remover", "green-screen-remover"],
	"circular-image-crop": ["background-remover"],
	"image-color-background-remover": ["green-screen-remover"],
	"hue-shift": ["green-screen-remover"],
	"image-layer-editor": ["3d-model-viewer"],
	"upsc-photo-resizer": ["image-dpi-converter"],
	"signature-resizer-under-20kb": ["signature-generator"],
	"image-to-pdf": ["document-scanner", "heic-to-pdf"],
	"pdf-merger": ["pdf-ocr-searchable", "document-scanner"],
	"pdf-compressor": ["pdf-ocr-searchable", "pdf-protect"],
	"pdf-ocr-searchable": ["image-ocr"],
	"pdf-restrict": ["pdf-protect"],
	"pdf-redact": ["pdf-protect"],
	"pdf-sign": ["signature-generator"],
	"html-to-pdf": ["epub-to-pdf"],
	"word-to-pdf": ["epub-to-pdf"],
	// Audio, video and devices
	"extract-audio": ["audio-to-mp3", "speech-to-text"],
	"voice-recorder": ["audio-to-mp3", "speech-to-text", "mic-test"],
	"audio-tempo": ["audio-to-mp3"],
	"speech-to-text": ["mic-test"],
	"audio-equalizer": ["speaker-test"],
	"tone-generator": ["speaker-test"],
	"webcam-recorder": ["webcam-test", "teleprompter"],
	"screen-recorder": ["mic-test", "teleprompter"],
	"what-is-my-screen-resolution": ["dead-pixel-test", "refresh-rate-test"],
	"resolution-calculator": ["refresh-rate-test", "dead-pixel-test"],
	"typing-speed-test": ["hindi-typing-test", "cps-test", "reaction-time-test"],
	"keyboard-tester": ["mouse-test", "gamepad-tester", "cps-test"],
	stopwatch: ["reaction-time-test"],
	// Calculators
	"date-difference-calculator": ["age-calculator"],
	"add-days": ["age-calculator"],
	"simple-interest": ["emi-calculator", "lumpsum-calculator"],
	"compound-interest-calculator": ["emi-calculator", "lumpsum-calculator"],
	"sip-calculator": ["lumpsum-calculator", "swp-calculator"],
	"fd-calculator-india": ["swp-calculator"],
	"gpa-to-4-scale-converter": ["grade-calculator", "cgpa-to-percentage-calculator"],
	"grade-calculator": ["cgpa-to-percentage-calculator", "final-grade-calculator"],
	"required-marks-calculator": ["final-grade-calculator"],
	"bmi-calculator": ["tdee-calculator"],
	"pace-calculator": ["tdee-calculator"],
	"brick-calculator": ["concrete-calculator"],
	"tile-calculator": ["concrete-calculator"],
	"volume-converter": ["concrete-calculator"],
	// Codes and chance
	"qr-code-generator": ["qr-code-reader"],
	"barcode-generator": ["qr-code-reader"],
	"morse-code": ["nato-phonetic-alphabet", "caesar-cipher"],
	"dice-roller": ["coin-flip"],
	"random-picker": ["coin-flip"],
	"random-number": ["coin-flip"],
};

/** Tools of other categories that a hub page points to, keyed by hub route. */
export const HUB_EXTRA_LINKS: Readonly<Record<string, readonly string[]>> = {
	"/calculators": ["age-calculator", "tdee-calculator", "percentage-calculator", "gst-calculator"],
	"/developer-tools": ["3d-model-viewer", "mermaid-diagram-editor", "json-formatter"],
	"/audio-tools": ["mic-test", "speaker-test", "text-to-speech"],
	"/video-tools": ["webcam-test", "teleprompter"],
	"/text-tools": ["online-notepad", "teleprompter", "typing-speed-test"],
	"/student-tools": ["final-grade-calculator", "online-notepad", "hindi-typing-test"],
	"/student-calculators": ["final-grade-calculator"],
	"/finance-tools": ["lumpsum-calculator", "swp-calculator"],
	"/qr-tools": ["qr-code-reader"],
};

export function getClusterMates(toolId: string): string[] {
	const mates = new Set<string>();
	for (const cluster of RELATED_CLUSTERS) {
		const index = cluster.indexOf(toolId);
		if (index !== -1) for (const id of [...cluster.slice(index + 1), ...cluster.slice(0, index)]) mates.add(id);
	}
	return [...mates];
}

#!/usr/bin/env node
/**
 * Copies browser-runtime workers, WASM binaries, and offline ML/OCR assets
 * from node_modules, src/assets & wasm-src into public/vendor/ (gitignored) so zero
 * tools ever need to fetch engines from third-party CDNs.
 *
 * Wired into `predev` and `prebuild` in package.json.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function copyAsset(srcRel, destRel, { optional = false } = {}) {
	const src = path.join(rootDir, srcRel);
	const dest = path.join(rootDir, destRel);
	if (!existsSync(src)) {
		if (optional) return false;
		throw new Error(`copy-vendor-assets: missing source asset ${srcRel}`);
	}
	mkdirSync(path.dirname(dest), { recursive: true });
	const srcStat = statSync(src);
	let same = false;
	if (existsSync(dest)) {
		try {
			const destStat = statSync(dest);
			if (destStat.size === srcStat.size && destStat.mtimeMs >= srcStat.mtimeMs) {
				same = true;
			} else if (destStat.size === srcStat.size && srcStat.size < 2 * 1024 * 1024) {
				same = Buffer.compare(readFileSync(dest), readFileSync(src)) === 0;
			}
		} catch {
			same = false;
		}
	}
	if (!same) {
		copyFileSync(src, dest);
	}
	return true;
}

const ASSETS = [
	// pdfjs-dist worker (exact path pinned by tests/unit/pdfjs-loader.test.ts)
	["node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", "public/vendor/pdf.worker.min.js", false],
	["node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", "public/vendor/pdf.worker.min.mjs", false],
	// Decoders for scans, character maps, stand-in fonts and color profiles (see PDF_SUPPORT_FILES in src/lib/pdfjs.ts).
	// quickjs runs the scripts inside PDF forms, which this site never does.
	...["wasm", "cmaps", "standard_fonts", "iccs"].flatMap((folder) =>
		readdirSync(path.join(rootDir, "node_modules/pdfjs-dist", folder))
			.filter((name) => !/quickjs/i.test(name))
			.map((name) => [`node_modules/pdfjs-dist/${folder}/${name}`, `public/vendor/pdfjs/${folder}/${name}`, false]),
	),

	// Liberation Sans (embedded by the EPUB to PDF converter)
	["node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf", "public/vendor/fonts/LiberationSans-Regular.ttf", false],
	["node_modules/pdfjs-dist/standard_fonts/LiberationSans-Bold.ttf", "public/vendor/fonts/LiberationSans-Bold.ttf", false],
	["node_modules/pdfjs-dist/standard_fonts/LiberationSans-Italic.ttf", "public/vendor/fonts/LiberationSans-Italic.ttf", false],
	["node_modules/pdfjs-dist/standard_fonts/LiberationSans-BoldItalic.ttf", "public/vendor/fonts/LiberationSans-BoldItalic.ttf", false],
	["node_modules/pdfjs-dist/standard_fonts/LICENSE_LIBERATION", "public/vendor/fonts/LICENSE_LIBERATION.txt", false],

	// Indian scripts in the EPUB, Word, PowerPoint and text to PDF converters: Noto Sans and the shaper that joins the letters
	...["Devanagari", "Bengali", "Gurmukhi", "Gujarati", "Oriya", "Tamil", "Telugu", "Kannada", "Malayalam"].flatMap((script) => {
		const folder = `node_modules/@expo-google-fonts/noto-sans-${script.toLowerCase()}`;
		return [
			[`${folder}/400Regular/NotoSans${script}_400Regular.ttf`, `public/vendor/fonts/NotoSans${script}-Regular.ttf`, false],
			[`${folder}/700Bold/NotoSans${script}_700Bold.ttf`, `public/vendor/fonts/NotoSans${script}-Bold.ttf`, false],
			[`${folder}/LICENSE_FONT`, `public/vendor/fonts/LICENSE_NOTO_${script.toUpperCase()}.txt`, false],
		];
	}),
	...["dist/index.mjs", "dist/harfbuzz.js", "dist/harfbuzz.wasm", "LICENSE"].map((name) => [`node_modules/harfbuzzjs/${name}`, `public/vendor/harfbuzz/${path.basename(name)}`, false]),

	// qpdf-wasm (PDF repair, encrypt, decrypt, restrict, linearize)
	["node_modules/@jspawn/qpdf-wasm/qpdf.js", "public/vendor/qpdf/qpdf.js", true],
	["node_modules/@jspawn/qpdf-wasm/qpdf.wasm", "public/vendor/qpdf/qpdf.wasm", true],

	// Mermaid pre-bundled browser runtime (avoids bundling 1,495 modular dist chunks during next build)
	["node_modules/mermaid/dist/mermaid.min.js", "public/vendor/mermaid/mermaid.min.js", true],

	// sql.js (SQLite WASM playground & inspector)
	["node_modules/sql.js/dist/sql-wasm-browser.wasm", "public/vendor/sql/sql-wasm-browser.wasm", true],
	["node_modules/sql.js/dist/sql-wasm-browser.js", "public/vendor/sql/sql-wasm-browser.js", true],

	// tesseract.js + language data (local OCR)
	["node_modules/tesseract.js/dist/worker.min.js", "public/vendor/tesseract/worker.min.js", true],
	["node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js", "public/vendor/tesseract/tesseract-core-lstm.wasm.js", true],
	["node_modules/tesseract.js-core/tesseract-core-lstm.wasm", "public/vendor/tesseract/tesseract-core-lstm.wasm", true],
	["node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js", "public/vendor/tesseract/tesseract-core-simd-lstm.wasm.js", true],
	["node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm", "public/vendor/tesseract/tesseract-core-simd-lstm.wasm", true],
	// Languages of src/lib/ocr/languages.ts
	...["eng", "hin", "ben", "guj", "kan", "mal", "mar", "ori", "pan", "tam", "tel", "fra", "deu", "ita", "por", "spa"].map((code) => [
		`node_modules/@tesseract.js-data/${code}/4.0.0_best_int/${code}.traineddata.gz`,
		`public/vendor/tesseract/${code}.traineddata.gz`,
		false,
	]),

	// MediaPipe Tasks Vision + Selfie Segmenter model
	["node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js", "public/vendor/mediapipe/vision_wasm_internal.js", true],
	["node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm", "public/vendor/mediapipe/vision_wasm_internal.wasm", true],
	["node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js", "public/vendor/mediapipe/vision_wasm_nosimd_internal.js", true],
	["node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm", "public/vendor/mediapipe/vision_wasm_nosimd_internal.wasm", true],
	["src/assets/person-segmentation/selfie_segmenter.tflite", "public/vendor/mediapipe/selfie_segmenter.tflite", true],

	// SHA-2 and SHA-3 for large files (source, version and build command in wasm-src/sums/sums.blood)
	["wasm-src/sums/sums.wasm", "public/vendor/blood/sums.wasm", false],
	// GIF frame encoder (source, version and build command in wasm-src/gif/README.md)
	["wasm-src/gif/gif.wasm", "public/vendor/blood/gif.wasm", false],

	// @jsquash WASM image codecs
	["node_modules/@jsquash/avif/codec/dec/avif_dec.wasm", "public/vendor/jsquash/avif_dec.wasm", true],
	["node_modules/@jsquash/avif/codec/enc/avif_enc.wasm", "public/vendor/jsquash/avif_enc.wasm", true],
	["node_modules/@jsquash/jpeg/codec/dec/mozjpeg_dec.wasm", "public/vendor/jsquash/mozjpeg_dec.wasm", true],
	["node_modules/@jsquash/jpeg/codec/enc/mozjpeg_enc.wasm", "public/vendor/jsquash/mozjpeg_enc.wasm", true],
	["node_modules/@jsquash/jxl/codec/dec/jxl_dec.wasm", "public/vendor/jsquash/jxl_dec.wasm", true],
	["node_modules/@jsquash/jxl/codec/enc/jxl_enc.wasm", "public/vendor/jsquash/jxl_enc.wasm", true],
	["node_modules/@jsquash/oxipng/codec/pkg/squoosh_oxipng_bg.wasm", "public/vendor/jsquash/squoosh_oxipng_bg.wasm", true],
	["node_modules/@jsquash/qoi/codec/dec/qoi_dec.wasm", "public/vendor/jsquash/qoi_dec.wasm", true],
	["node_modules/@jsquash/qoi/codec/enc/qoi_enc.wasm", "public/vendor/jsquash/qoi_enc.wasm", true],
];

let copied = 0;
for (const [src, dest, optional] of ASSETS) {
	if (copyAsset(src, dest, { optional })) copied++;
}
console.log(`copy-vendor-assets: verified/copied ${copied} browser runtime asset(s) into public/vendor/`);

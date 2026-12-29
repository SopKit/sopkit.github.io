import { distinctColors } from "@/lib/image/palette";
import { openPngShrinker } from "@/lib/image/png-shrink";
import { originalFormat } from "./tone-tools.js";

const SAME = "Same as original";
const TURNS = { "90° right": 90, "90° left": -90, "180°": 180, "Another angle": null, "No turn, only flip": 0 };
const SHAPES = ["Every picture", "Only wide pictures", "Only tall pictures"];
/** Counting stops here; a photo has more than anyone wants to know exactly. */
const COLOR_COUNT_LIMIT = 65536;

const bytes = (size) => (size < 1024 ? `${size} bytes` : size < 1048576 ? `${(size / 1024).toFixed(1)} KB` : `${(size / 1048576).toFixed(2)} MB`);

/** "176.7 KB before, 140.1 KB after, 20.7% smaller" */
export function sizeChange(before, after) {
	const share = ((before - after) / before) * 100;
	const change = Math.abs(share) < 0.05 ? "the same size" : `${Math.abs(share).toFixed(1)}% ${share > 0 ? "smaller" : "larger"}`;
	return `${bytes(before)} before, ${bytes(after)} after, ${change}`;
}

/** Whether a batch rule such as "Only wide pictures" covers a picture of this size. */
export function turnApplies(rule, width, height) {
	if (rule === SHAPES[1]) return width > height;
	if (rule === SHAPES[2]) return height > width;
	return true;
}

/** The name, or the name with a number when an earlier result already took it. */
export function freeName(name, used) {
	const dot = name.lastIndexOf(".");
	const [base, extension] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
	let free = name;
	for (let copy = 2; used.has(free.toLowerCase()); copy++) free = `${base}-${copy}${extension}`;
	used.add(free.toLowerCase());
	return free;
}

/**
 * MozJPEG, OxiPNG, the color reducer and the batch rotator. The image helpers
 * are handed in by visual.js.
 */
export function createShrinkTools(kit) {
	const { imageFiles, filesOrThrow, decodeImage, drawSource, opaque, imageData, imageResult, rotateImage, jpegEncode, filename, number, choice, color, flag, quality } = kit;

	/** Runs `work` on one file after another. A bad file is reported and the rest go on. */
	async function each(files, { signal, onProgress } = {}, work) {
		const inputs = filesOrThrow(files);
		const used = new Set();
		const results = [];
		const skipped = [];
		let before = 0;
		let after = 0;
		for (const [index, file] of inputs.entries()) {
			signal?.throwIfAborted();
			onProgress?.((index / inputs.length) * 100, `${index + 1} of ${inputs.length}: ${file.name}`);
			// Lets the progress line appear before the encoder keeps the page busy.
			await new Promise((resolve) => setTimeout(resolve, 0));
			try {
				const result = await work(file);
				result.name = freeName(result.name, used);
				before += file.size;
				after += result.blob.size;
				results.push(result);
			} catch (error) {
				signal?.throwIfAborted();
				skipped.push(`${file.name}: ${error?.message || "could not be read."}`);
			}
		}
		if (!results.length) throw new Error(inputs.length === 1 ? skipped[0].slice(inputs[0].name.length + 2) : `None of the ${inputs.length} files could be used. ${skipped.join(" ")}`);
		if (inputs.length === 1) return results;
		const text = [
			`${results.length} of ${inputs.length} files done. ${sizeChange(before, after)}.`,
			...(skipped.length ? ["", `Skipped ${skipped.length}:`, ...skipped.map((line) => `- ${line}`)] : []),
		].join("\n");
		return [{ name: "Summary", text }, ...results];
	}

	async function withPicture(file, work) {
		const picture = await decodeImage(file);
		try {
			return await work(picture);
		} finally {
			picture.close?.();
		}
	}

	return {
		"mozjpeg-optimizer": {
			action: "Make JPEG",
			fields: [
				imageFiles(true),
				quality(80),
				flag("progressive", "Progressive JPEG", true),
				choice("subsampling", "Color detail (chroma subsampling)", ["Automatic", "4:4:4", "4:2:0"]),
			],
			run(values, context) {
				return each(values.files, context, (file) =>
					withPicture(file, async (picture) => {
						const surface = opaque(drawSource(picture));
						const encoded = await jpegEncode(imageData(surface), { ...values, quality: Number(values.quality) });
						const blob = new Blob([encoded], { type: "image/jpeg" });
						const grew = blob.size >= file.size;
						const advice = originalFormat(file) === "JPEG" ? "The file you chose was already compressed harder than this. Keep it, or lower the quality." : "JPEG does not suit this picture. Keep the file you chose unless you need a JPEG.";
						return {
							name: `${filename(file.name)}-mozjpeg.jpg`,
							blob,
							preview: true,
							text:
								`${surface.width} × ${surface.height} px · ${sizeChange(file.size, blob.size)}` +
								(grew ? `\n${advice}` : ""),
						};
					}),
				);
			},
		},
		"png-lossless-optimizer": {
			action: "Optimize PNG",
			fields: [
				{ name: "files", label: "PNG files", type: "file", accept: ".png,image/png", multiple: true },
				number("level", "Effort, 1 (fast) to 6 (slow)", 2, 1, 6),
			],
			async run(values, context = {}) {
				const level = Number(values.level);
				if (!Number.isInteger(level) || level < 1 || level > 6) throw new Error("Enter an effort from 1 to 6.");
				filesOrThrow(values.files);
				const shrinker = openPngShrinker();
				context.signal?.addEventListener("abort", shrinker.close, { once: true });
				try {
					return await each(values.files, context, async (file) => {
						const original = new Uint8Array(await file.arrayBuffer());
						if (original[0] !== 0x89 || original[1] !== 0x50) throw new Error("this is not a PNG file. For JPG or WebP use the image compressor.");
						let packed;
						try {
							packed = (await shrinker.repack(original, level)).bytes;
						} catch {
							throw new Error("the PNG is damaged or cut off.");
						}
						const better = packed.length < original.length;
						return {
							name: `${filename(file.name)}-optimized.png`,
							blob: new Blob([better ? packed : original], { type: "image/png" }),
							preview: true,
							text: better ? sizeChange(file.size, packed.length) : `${bytes(file.size)}. Nothing was left to save, so this is your file, unchanged.`,
						};
					});
				} finally {
					shrinker.close();
				}
			},
		},
		"image-palette-reducer": {
			action: "Reduce colors",
			fields: [
				imageFiles(),
				number("colors", "Maximum number of colors (2 to 256)", 16, 2, 256),
				flag("dither", "Dithering (mix dots to imitate missing colors)"),
			],
			async run(values, context = {}) {
				const [file] = filesOrThrow(values.files);
				const colors = Number(values.colors);
				if (!Number.isInteger(colors) || colors < 2 || colors > 256) throw new Error("Enter 2 to 256 colors.");
				const shrinker = openPngShrinker();
				context.signal?.addEventListener("abort", shrinker.close, { once: true });
				try {
					return await withPicture(file, async (picture) => {
						const pixels = imageData(drawSource(picture));
						const { width, height } = pixels;
						const found = distinctColors(pixels.data, COLOR_COUNT_LIMIT);
						const { bytes: png, exact, hardEdges, shares } = await shrinker.encode(pixels, { level: 2, colors, dither: Boolean(values.dither) });
						const blob = new Blob([png], { type: "image/png" });
						const hidden = shares.some(({ hex }) => hex === "#00000000");
						const lines = [
							`${width} × ${height} px, PNG. ${sizeChange(file.size, blob.size)}.`,
							`Colors before: ${found ? found.size.toLocaleString("en-US") : `more than ${COLOR_COUNT_LIMIT.toLocaleString("en-US")}`}. Colors now: ${shares.length}${hidden ? ", counting transparent as one" : ""}.`,
							...(exact ? ["The picture had no more colors than you allowed, so no pixel changed."] : []),
							...(hardEdges ? ["Soft see-through edges were made hard, so that every color goes to the picture itself. Allow more than 32 colors to keep them soft."] : []),
							"",
							"Share  Color",
							...shares.map(({ hex, share }) => `${(share < 0.0005 ? "<0.1" : (share * 100).toFixed(1)).padStart(5)}%  ${hex === "#00000000" ? "transparent" : hex}`),
						];
						return [{ name: `${filename(file.name)}-${shares.length}-colors.png`, blob, preview: true, text: lines.join("\n") }];
					});
				} finally {
					shrinker.close();
				}
			},
		},
		"batch-rotate": {
			action: "Rotate all",
			fields: [
				imageFiles(true),
				choice("turn", "Turn", Object.keys(TURNS)),
				number("angle", "Angle in degrees, for Another angle", 45, -360, 360, 0.1),
				choice("which", "Turn which pictures", SHAPES),
				flag("horizontal", "Mirror left and right"),
				flag("vertical", "Mirror top and bottom"),
				choice("format", "Save as", [SAME, "JPEG", "PNG", "WebP"]),
				number("quality", "Quality of JPEG and WebP (%)", 92, 1, 100),
				color("background", "Corner color in JPEG, for Another angle", "#ffffff"),
			],
			async run(values, context = {}) {
				const angle = TURNS[values.turn] ?? Number(values.angle);
				if (values.angle === "" || !Number.isFinite(angle) || Math.abs(angle) > 360) throw new Error("Enter an angle from -360 to 360 degrees.");
				const { horizontal, vertical } = values;
				if (angle % 360 === 0 && !horizontal && !vertical) throw new Error("Nothing to do yet: choose a turn, or switch on one of the mirror options.");
				let shrinker = null;
				/** Browsers write PNG loosely: a logo came out three times larger than it went in. */
				const pack = async (result) => {
					shrinker ??= openPngShrinker();
					const { bytes: packed } = await shrinker.repack(new Uint8Array(await result.blob.arrayBuffer()), 1);
					if (packed.length >= result.blob.size) return result;
					return { ...result, blob: new Blob([packed], { type: "image/png" }), text: result.text.replace(/· .*$/, `· ${packed.length.toLocaleString()} bytes`) };
				};
				context.signal?.addEventListener("abort", () => shrinker?.close(), { once: true });
				const turnOne = (file) =>
					withPicture(file, async (picture) => {
						const chosen = values.format && values.format !== SAME ? values.format : originalFormat(file);
						const applies = turnApplies(values.which, picture.width, picture.height);
						if (!applies && chosen === originalFormat(file) && file.type === `image/${chosen.toLowerCase()}`) {
							return { name: file.name, blob: file, preview: true, text: `${picture.width} × ${picture.height} px · not turned, this is your file as it was` };
						}
						const turned = applies ? rotateImage(picture, { angle, horizontal, vertical }) : drawSource(picture);
						const result = await imageResult(turned, filename(file.name) + (applies ? "-rotated" : ""), chosen, values);
						return chosen === "PNG" ? pack(result) : result;
					});
				try {
					return await each(values.files, context, turnOne);
				} finally {
					shrinker?.close();
				}
			},
		},
	};
}

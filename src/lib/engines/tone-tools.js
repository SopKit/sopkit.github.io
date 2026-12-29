import {
	addFilmGrain,
	applyGamma,
	noiseTexture,
	rotateHueHsl,
	rotateHueKeepingBrightness,
	simulateColorBlindness,
	sobelEdges,
} from "@/lib/image/pixel-math";

const SAME = "Same as original";
const OUTPUTS = [SAME, "PNG", "JPEG", "WebP", "AVIF"];
const VISION = {
	"Protanopia (red-blind)": "protanopia",
	"Deuteranopia (green-blind)": "deuteranopia",
	"Tritanopia (blue-blind)": "tritanopia",
	"Achromatopsia (no color)": "achromatopsia",
};
const EDGE_STYLES = {
	"White lines on black": "white-on-black",
	"Black lines on white": "black-on-white",
	"Black lines, transparent background": "transparent",
};
const HUE_METHODS = ["Color wheel (HSL)", "Keep brightness (CSS hue-rotate)"];

const SVG_EXAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with Inkscape -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="160" height="100" viewBox="0 0 160 100" version="1.1" inkscape:version="1.3">
  <metadata id="metadata5">Drawing exported from an editor</metadata>
  <g inkscape:label="Layer 1" inkscape:groupmode="layer" id="layer1">
    <rect x="0.0000000" y="0.0000000" width="160.00000" height="100.00000" rx="14.000000" fill="#224499" />
    <path style="fill:#ffcc00;stroke:none;-inkscape-stroke:none" d="M 80.000000,18.000000 L 88.229490,68.673762 L 48.043180,40.616920 L 111.95682,40.616920 L 71.770510,68.673762 Z" id="path12" />
  </g>
</svg>`;

function within(value, label, min, max) {
	const number = Number(value);
	if (value === "" || value == null || !Number.isFinite(number) || number < min || number > max) {
		throw new Error(`Enter a ${label} from ${min} to ${max}.`);
	}
	return number;
}

/** Format that keeps the type of the uploaded file; types a browser cannot write become PNG or JPEG. */
export function originalFormat(file) {
	const type = (file.type || "").toLowerCase();
	const name = (file.name || "").toLowerCase();
	if (type === "image/jpeg" || /\.(jpe?g|heic|heif)$/.test(name) || /hei[cf]/.test(type)) return "JPEG";
	if (type === "image/webp" || name.endsWith(".webp")) return "WebP";
	if (type === "image/avif" || name.endsWith(".avif")) return "AVIF";
	return "PNG";
}

/**
 * Engines for the colour and texture tools, plus the batch processor. The image
 * helpers (decoding, encoding, field builders) are handed in by visual.js.
 */
export function createToneTools(kit) {
	const { imageFiles, filesOrThrow, decodeImage, canvas, drawSource, imageData, context, imageResult, filename, sizeTo, number, choice, color, flag, field, quality } = kit;
	const outputFields = () => [choice("format", "Output format", OUTPUTS), quality(90)];
	const resolveFormat = (values, file) => (!values.format || values.format === SAME ? originalFormat(file) : values.format);

	function paint(image, process) {
		const surface = drawSource(image);
		const pixels = imageData(surface);
		process(pixels);
		context(surface).putImageData(pixels, 0, 0);
		return surface;
	}

	function pixelTool(action, fields, suffix, prepare, fixedFormat) {
		return {
			action,
			fields: [imageFiles(), ...fields, ...(fixedFormat ? [] : outputFields())],
			async run(values) {
				const [file] = filesOrThrow(values.files);
				const process = prepare(values);
				const image = await decodeImage(file);
				try {
					return [await imageResult(paint(image, process), filename(file.name) + suffix, fixedFormat || resolveFormat(values, file), values)];
				} finally {
					image.close?.();
				}
			},
		};
	}

	return {
		"hue-shift": pixelTool(
			"Shift hue",
			[number("angle", "Hue shift (degrees)", 75, -360, 360), choice("method", "Method", HUE_METHODS)],
			"-hue",
			(values) => {
				const angle = within(values.angle, "hue shift", -360, 360);
				return (pixels) => (values.method === HUE_METHODS[1] ? rotateHueKeepingBrightness : rotateHueHsl)(pixels, angle);
			},
		),
		"gamma-correction": pixelTool(
			"Apply gamma",
			[number("gamma", "Gamma (above 1 brightens, below 1 darkens)", 1.4, 0.1, 5, 0.1)],
			"-gamma",
			(values) => {
				const gamma = within(values.gamma, "gamma", 0.1, 5);
				return (pixels) => applyGamma(pixels, gamma);
			},
		),
		"edge-detection": pixelTool(
			"Find edges",
			[
				choice("style", "Lines", Object.keys(EDGE_STYLES)),
				number("strength", "Edge brightness (%)", 200, 10, 1000, 10),
				number("threshold", "Ignore edges weaker than (0-255)", 0, 0, 255),
			],
			"-edges",
			(values) => {
				const strength = within(values.strength, "edge brightness", 10, 1000) / 100;
				const threshold = within(values.threshold, "threshold", 0, 255);
				return (pixels) => sobelEdges(pixels, { strength, threshold, style: EDGE_STYLES[values.style] });
			},
			"PNG",
		),
		"film-grain": pixelTool(
			"Add grain",
			[
				number("amount", "Grain amount (%)", 30, 0, 100),
				number("size", "Grain size (px)", 1, 1, 20, 0.5),
				flag("color", "Color grain (separate red, green and blue noise)"),
			],
			"-grain",
			(values) => {
				const amount = within(values.amount, "grain amount", 0, 100);
				const size = within(values.size, "grain size", 1, 20);
				return (pixels) => addFilmGrain(pixels, { amount, size, color: Boolean(values.color) });
			},
		),
		"image-color-blindness": {
			action: "Simulate",
			fields: [
				imageFiles(),
				choice("vision", "Color vision", ["All four types", ...Object.keys(VISION)]),
				number("severity", "Severity (%), 100 = full", 100, 10, 100, 10),
				flag("original", "Show the original first", true),
			],
			async run(values, { signal } = {}) {
				const [file] = filesOrThrow(values.files);
				const severity = within(values.severity, "severity", 10, 100);
				const chosen = VISION[values.vision] ? [values.vision] : Object.keys(VISION);
				const image = await decodeImage(file);
				try {
					const name = filename(file.name);
					const results = [];
					if (values.original) {
						const original = await imageResult(drawSource(image), `${name}-original`, "PNG", values);
						results.push({ ...original, text: `Original · ${original.text}` });
					}
					for (const label of chosen) {
						signal?.throwIfAborted();
						const type = VISION[label];
						const surface = paint(image, (pixels) => simulateColorBlindness(pixels, type, severity / 100));
						const result = await imageResult(surface, `${name}-${type}`, "PNG", values);
						results.push({ ...result, text: `${label}, severity ${severity}% · ${result.text}` });
					}
					return results;
				} finally {
					image.close?.();
				}
			},
		},
		"noise-texture-generator": {
			action: "Generate texture",
			fields: [
				number("width", "Width (px)", 512, 1, 4096),
				number("height", "Height (px)", 512, 1, 4096),
				color("base", "Background color", "#221b47"),
				flag("transparent", "Transparent background (overlay)"),
				number("strength", "Noise strength (%)", 16, 1, 100),
				number("size", "Grain size (px)", 1, 1, 50, 0.5),
				flag("color", "Color noise"),
				number("seed", "Seed", 7, 0, 4294967295),
			],
			async run(values) {
				const width = Math.round(within(values.width, "width", 1, 4096));
				const height = Math.round(within(values.height, "height", 1, 4096));
				const strength = within(values.strength, "noise strength", 1, 100);
				const size = within(values.size, "grain size", 1, 50);
				const seed = Math.floor(within(values.seed, "seed", 0, 4294967295));
				if (!values.transparent && !/^#[0-9a-f]{6}$/i.test(values.base)) throw new Error("Enter the background color as #rrggbb.");
				const base = [1, 3, 5].map((at) => Number.parseInt(String(values.base).slice(at, at + 2), 16));
				const surface = canvas(width, height);
				const pixels = context(surface).createImageData(width, height);
				pixels.data.set(noiseTexture({ width, height, base, strength, size, color: Boolean(values.color), transparent: Boolean(values.transparent), seed }));
				context(surface).putImageData(pixels, 0, 0);
				const result = await imageResult(surface, "noise-texture", "PNG");
				const css = [
					...(values.transparent ? [] : [`background-color: ${values.base};`]),
					'background-image: url("noise-texture.png");',
					`background-size: ${width}px ${height}px;`,
				].join("\n");
				return [{ ...result, text: css }];
			},
		},
		"svg-optimizer": {
			action: "Optimize SVG",
			fields: [
				{ name: "files", label: "SVG file (optional)", type: "file", accept: "image/svg+xml,.svg", multiple: false, required: false },
				field("source", "SVG markup (used when no file is chosen)", "textarea", SVG_EXAMPLE),
				number("decimals", "Decimal places in coordinates", 3, 0, 6),
				flag("scripts", "Remove scripts and event handlers", true),
				flag("ids", "Remove ids that nothing in the file uses"),
				flag("responsive", "Remove width and height, keep viewBox"),
			],
			async run(values) {
				const file = values.files?.[0];
				const source = file ? await file.text() : String(values.source ?? "");
				if (!source.trim()) throw new Error("Choose an SVG file or paste SVG markup.");
				const decimals = Math.round(within(values.decimals, "number of decimal places", 0, 6));
				// Markup copied from a web page often lacks the namespaces a separate SVG file needs.
				const missing = [
					["xmlns", "http://www.w3.org/2000/svg", !/\sxmlns(:[\w-]+)?\s*=/.test(source.match(/<(?:[\w-]+:)?svg\b[^>]*>/)?.[0] ?? "")],
					["xmlns:xlink", "http://www.w3.org/1999/xlink", /\sxlink:/.test(source) && !/\sxmlns:xlink\s*=/.test(source)],
				].filter(([, , needed]) => needed);
				const complete = source.trim().replace(/<svg(?=[\s/>])/, `$&${missing.map(([name, uri]) => ` ${name}="${uri}"`).join("")}`);
				const parsed = new DOMParser().parseFromString(complete, "image/svg+xml");
				const problem = parsed.querySelector("parsererror");
				if (problem) {
					const detail = problem.textContent?.match(/error on line \d+[^\n]*?(?=Below is a rendering|\n|$)/i)?.[0];
					throw new Error(`This is not valid SVG XML${detail ? `: ${detail.trim()}` : "."}`);
				}
				const root = parsed.documentElement;
				if (root.localName !== "svg") throw new Error(`The file starts with <${root.localName}>, not <svg>.`);
				if (root.namespaceURI !== "http://www.w3.org/2000/svg") {
					throw new Error('The <svg> tag has the wrong namespace. It must read xmlns="http://www.w3.org/2000/svg".');
				}
				const { optimizeSvgDocument } = await import("@/lib/svg/optimize");
				const { removed, notes } = optimizeSvgDocument(root, {
					decimals,
					removeScripts: Boolean(values.scripts),
					removeUnusedIds: Boolean(values.ids),
					makeResponsive: Boolean(values.responsive),
				});
				const markup = new XMLSerializer().serializeToString(root);
				const blob = new Blob([markup], { type: "image/svg+xml" });
				const before = file ? file.size : new Blob([source]).size;
				const change = ((before - blob.size) / before) * 100;
				const report = [
					`${before.toLocaleString("en-US")} bytes in, ${blob.size.toLocaleString("en-US")} bytes out (${Math.abs(change).toFixed(1)}% ${change >= 0 ? "smaller" : "larger"}).`,
					...(removed.length ? [`Removed: ${removed.join(", ")}.`] : []),
					...(missing.length ? [`Added: ${missing.map(([name]) => name).join(", ")}, which an SVG file needs to open.`] : []),
					...notes,
				].join("\n");
				return [
					{ name: "Result", text: report },
					{ name: file ? `${filename(file.name)}.min.svg` : "optimized.svg", blob, text: markup },
				];
			},
		},
		"batch-images": {
			action: "Process images",
			fields: [
				imageFiles(true),
				choice("mode", "Resize by", ["Pixels", "Percentage"]),
				number("width", "Width (px), empty = automatic", ""),
				number("height", "Height (px), empty = automatic", ""),
				number("percent", "Percentage", 100, 1, 1000),
				choice("fit", "Fit", ["Keep aspect ratio", "Stretch"]),
				choice("format", "Output format", OUTPUTS),
				quality(),
				flag("enlarge", "Enlarge images smaller than this size"),
			],
			async run(values, { signal } = {}) {
				const inputs = filesOrThrow(values.files);
				const results = [];
				const skipped = [];
				const used = new Set();
				let before = 0;
				let after = 0;
				for (const file of inputs) {
					signal?.throwIfAborted();
					let image;
					try {
						image = await decodeImage(file);
						let surface = sizeTo(image, values);
						if (values.mode !== "Percentage" && values.fit !== "Stretch" && !values.enlarge && (surface.width > image.width || surface.height > image.height)) {
							surface = drawSource(image);
						}
						const result = await imageResult(surface, filename(file.name), resolveFormat(values, file), values);
						const base = filename(result.name);
						const extension = result.name.slice(base.length);
						for (let copy = 2; used.has(result.name.toLowerCase()); copy++) result.name = `${base}-${copy}${extension}`;
						used.add(result.name.toLowerCase());
						before += file.size;
						after += result.blob.size;
						results.push(result);
					} catch (error) {
						skipped.push(`${file.name}: ${error?.message || "could not be read."}`);
					} finally {
						image?.close?.();
					}
				}
				if (!results.length) throw new Error(inputs.length === 1 ? skipped[0] : `None of the ${inputs.length} files could be processed. ${skipped.join(" ")}`);
				const megabytes = (size) => `${(size / 1048576).toFixed(2)} MB`;
				const summary = [
					`${results.length} of ${inputs.length} images processed. ${megabytes(before)} in, ${megabytes(after)} out.`,
					...(skipped.length ? ["", `Skipped ${skipped.length}:`, ...skipped.map((line) => `- ${line}`)] : []),
				].join("\n");
				return [{ name: "Summary", text: summary }, ...results];
			},
		},
	};
}

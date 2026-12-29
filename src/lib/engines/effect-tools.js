import { addFilmGrain, applyGamma, rotateHueKeepingBrightness, sobelEdges } from "@/lib/image/pixel-math";
import {
	applySteps,
	duotone,
	emboss,
	filterStep,
	gaussianBlur,
	halftoneDots,
	invertColors,
	invertLightness,
	otsuCutoff,
	pencilSketch,
	posterize,
	sepia,
	solarize,
	threshold,
	tint,
	toGrayscale,
	unsharpMask,
	vignette,
} from "@/lib/image/photo-effects";
import { originalFormat } from "./tone-tools.js";

const SAME = "Same as original";
const OUTPUTS = [SAME, "PNG", "JPEG", "WebP"];

const TONES = {
	"Natural brightness": "natural",
	"Equal mix of red, green and blue": "average",
	"Red channel only": "red",
	"Green channel only": "green",
	"Blue channel only": "blue",
};
const NEGATIVE = "Colors (photo negative)";
const KEEP_HUES = "Brightness only (keep the hues)";
const EACH_CHANNEL = "Red, green and blue separately";
const GRAYS = "Shades of gray";
const PENCIL = "Pencil";
const COLORED_PENCIL = "Colored pencil";
const ONE_INK = "One ink color";
const FOUR_INKS = "Four inks (CMYK)";

/** Offsets from the black screen: the classic 15, 75, 0 and 45 degrees when black sits at 45. */
const INKS = [
	["yellow", "#fff200", -45],
	["cyan", "#00aeef", -30],
	["magenta", "#ec008c", 30],
	["black", "#231f20", 0],
];

const LOOKS = {
	Natural: [],
	Noir: [filterStep.grayscale(1), filterStep.contrast(1.35)],
	Warm: [filterStep.sepia(0.45), filterStep.saturate(1.35)],
	Cool: [filterStep.gain([0.9, 0.98, 1.1]), filterStep.saturate(0.9)],
	Matte: [filterStep.contrast(0.75), filterStep.brightness(1.11), filterStep.saturate(0.8)],
	Vintage: [filterStep.sepia(0.7), filterStep.contrast(0.85)],
};

const EFFECTS = [
	"Grayscale", "Sepia", "Invert", "Duotone", "Posterize", "Threshold", "Emboss", "Edges", "Sketch", "Tint",
	"Vignette", "Grain", "Sharpen", "Gamma", "Solarize", "Halftone", "Pixel art", "Blur", "Hue shift", "Warm",
];

function within(value, label, min, max) {
	const number = Number(value);
	if (value === "" || value == null || !Number.isFinite(number) || number < min || number > max) {
		throw new Error(`Enter a ${label} from ${min} to ${max}.`);
	}
	return number;
}

function rgb(value, label) {
	const hex = String(value ?? "").trim().replace(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i, "#$1$1$2$2$3$3");
	if (!/^#?[0-9a-f]{6}$/i.test(hex)) throw new Error(`Enter the ${label} as a hex value such as #1a2b3c.`);
	const digits = hex.replace("#", "");
	return [0, 2, 4].map((at) => Number.parseInt(digits.slice(at, at + 2), 16));
}

const css = (color) => `rgb(${color.join(" ")})`;

/**
 * Engines of the photo effect pages. The image helpers (decoding, encoding,
 * field builders) are handed in by visual.js.
 */
export function createEffectTools(kit) {
	const { imageFiles, filesOrThrow, decodeImage, canvas, drawSource, imageData, context, imageResult, filename, pixelate, number, choice, color, flag, quality } = kit;

	/** Changes the pixels in place. Whatever `process` returns is shown under the result. */
	const onPixels = (process) => (image) => {
		const surface = drawSource(image);
		const pixels = imageData(surface);
		const remark = process(pixels);
		context(surface).putImageData(pixels, 0, 0);
		return { surface, remark: typeof remark === "string" ? remark : undefined };
	};

	/** `prepare` checks the settings once and returns the function that draws one image. */
	const effectTool = ({ action, note, fields, suffix, format, prepare }) => ({
		action,
		...(note ? { note } : {}),
		fields: [imageFiles(true), ...fields, ...(format ? [] : [choice("format", "Output format", OUTPUTS), quality(90)])],
		async run(values, { signal, onProgress } = {}) {
			const inputs = filesOrThrow(values.files);
			const draw = prepare(values);
			const results = [];
			const skipped = [];
			for (const [index, file] of inputs.entries()) {
				signal?.throwIfAborted();
				if (inputs.length > 1) {
					onProgress?.((index / inputs.length) * 100, `Image ${index + 1} of ${inputs.length}`);
					// Gives the browser a moment to show the progress and to react to Cancel.
					await new Promise((resolve) => setTimeout(resolve, 0));
				}
				let image;
				try {
					image = await decodeImage(file);
					const { surface, remark } = draw(image);
					const selected = format || (OUTPUTS.includes(values.format) && values.format !== SAME ? values.format : originalFormat(file));
					const result = await imageResult(surface, filename(file.name) + suffix, selected, { quality: values.quality });
					results.push(remark ? { ...result, text: `${result.text}\n${remark}` } : result);
				} catch (error) {
					if (inputs.length === 1) throw error;
					skipped.push(`${file.name}: ${error?.message || "could not be read."}`);
				} finally {
					image?.close?.();
				}
			}
			if (!results.length) throw new Error(`None of the ${inputs.length} images could be processed. ${skipped.join(" ")}`);
			return skipped.length ? [...results, { name: "Skipped files", text: skipped.join("\n") }] : results;
		},
	});

	const amount = (label, value) => number("amount", label, value, 0, 100);
	const contrast = () => number("contrast", "Contrast (%)", 100, 0, 300);
	const spacing = number("block", "Dot spacing (px)", 12, 3, 200);

	/** A setting that only these effects of the "image-effects" page use, so it is hidden for the others. */
	const only = (field, ...effects) => ({ ...field, showWhen: { field: "effect", is: effects } });

	/** Blur width for a sketch, so the same setting looks alike on a small and a large photo. */
	const sketchRadius = (pixels, detail) => Math.max(0.8, (Math.max(pixels.width, pixels.height) * detail) / 1000);

	function halftone(image, { spacing: gap, angle, inks, background, contrast: percent }) {
		const pixels = imageData(drawSource(image));
		const result = canvas(image.width, image.height);
		const output = context(result);
		if (background) {
			output.fillStyle = background;
			output.fillRect(0, 0, result.width, result.height);
		}
		for (const [ink, fill, offset] of inks) {
			const layer = inks.length > 1 ? canvas(image.width, image.height) : result;
			const ctx = context(layer);
			const dots = halftoneDots(pixels, { spacing: gap, angle: angle + offset, ink, contrast: percent });
			ctx.fillStyle = fill;
			for (let start = 0; start < dots.length; start += 1500) {
				ctx.beginPath();
				for (let i = start; i < Math.min(dots.length, start + 1500); i += 3) {
					ctx.moveTo(dots[i] + dots[i + 2], dots[i + 1]);
					ctx.arc(dots[i], dots[i + 1], dots[i + 2], 0, Math.PI * 2);
				}
				ctx.fill();
			}
			if (layer !== result) {
				// Printing inks are see-through: where two screens overlap, their colors multiply.
				output.globalCompositeOperation = "multiply";
				output.drawImage(layer, 0, 0);
				output.globalCompositeOperation = "source-over";
				layer.width = layer.height = 0;
			}
		}
		return { surface: result };
	}

	const filterFields = [
		number("brightness", "Brightness (%)", 100, 0, 300),
		number("contrast", "Contrast (%)", 100, 0, 300),
		number("saturation", "Saturation (%)", 100, 0, 300),
		number("grayscale", "Grayscale (%)", 0, 0, 100),
		number("sepia", "Sepia (%)", 0, 0, 100),
		number("invert", "Invert (%)", 0, 0, 100),
		number("blur", "Blur (px)", 0, 0, 40, 0.1),
	];

	return {
		"image-filters": effectTool({
			action: "Apply filter",
			fields: [choice("look", "Look", Object.keys(LOOKS)), ...filterFields],
			suffix: "-filtered",
			prepare(values) {
				const read = Object.fromEntries(filterFields.map((item) => [item.name, within(values[item.name], item.label.replace(/ \(.*/, "").toLowerCase(), item.min, item.max)]));
				const steps = [
					...(LOOKS[values.look] ?? []),
					...(read.brightness !== 100 ? [filterStep.brightness(read.brightness / 100)] : []),
					...(read.contrast !== 100 ? [filterStep.contrast(read.contrast / 100)] : []),
					...(read.saturation !== 100 ? [filterStep.saturate(read.saturation / 100)] : []),
					...(read.grayscale ? [filterStep.grayscale(read.grayscale / 100)] : []),
					...(read.sepia ? [filterStep.sepia(read.sepia / 100)] : []),
					...(read.invert ? [filterStep.invert(read.invert / 100)] : []),
				];
				return onPixels((pixels) => {
					applySteps(pixels, steps);
					gaussianBlur(pixels, read.blur);
				});
			},
		}),
		"grayscale-image": effectTool({
			action: "Make black and white",
			fields: [choice("tone", "Gray from", Object.keys(TONES)), contrast()],
			suffix: "-grayscale",
			prepare(values) {
				const percent = within(values.contrast, "contrast", 0, 300);
				return onPixels((pixels) => toGrayscale(pixels, { tone: TONES[values.tone], contrast: percent }));
			},
		}),
		"sepia-filter": effectTool({
			action: "Apply sepia",
			fields: [amount("Strength (%)", 100)],
			suffix: "-sepia",
			prepare(values) {
				const strength = within(values.amount, "strength", 0, 100) / 100;
				return onPixels((pixels) => sepia(pixels, strength));
			},
		}),
		"invert-image": effectTool({
			action: "Invert image",
			fields: [choice("mode", "Invert", [NEGATIVE, KEEP_HUES])],
			suffix: "-inverted",
			prepare: (values) => onPixels(values.mode === KEEP_HUES ? invertLightness : invertColors),
		}),
		"duotone-generator": effectTool({
			action: "Make duotone",
			fields: [color("shadows", "Shadows", "#190f3a"), color("highlights", "Highlights", "#ffe18c"), contrast()],
			suffix: "-duotone",
			prepare(values) {
				const options = { shadows: rgb(values.shadows, "shadow color"), highlights: rgb(values.highlights, "highlight color"), contrast: within(values.contrast, "contrast", 0, 300) };
				return onPixels((pixels) => duotone(pixels, options));
			},
		}),
		"posterize-image": effectTool({
			action: "Posterize",
			fields: [number("levels", "Levels", 4, 2, 32), choice("mode", "Reduce", [EACH_CHANNEL, GRAYS])],
			suffix: "-posterized",
			format: "PNG",
			prepare(values) {
				const levels = Math.round(within(values.levels, "number of levels", 2, 32));
				return onPixels((pixels) => posterize(pixels, levels, values.mode === GRAYS));
			},
		}),
		"threshold-image": effectTool({
			action: "Apply threshold",
			fields: [number("cutoff", "Cutoff (0-255)", 128, 0, 255), flag("auto", "Find the cutoff automatically"), flag("swap", "Swap black and white")],
			suffix: "-threshold",
			format: "PNG",
			prepare(values) {
				const fixed = values.auto ? null : within(values.cutoff, "cutoff", 0, 255);
				return onPixels((pixels) => {
					const cutoff = fixed ?? otsuCutoff(pixels);
					threshold(pixels, { cutoff, swap: Boolean(values.swap) });
					return `${values.auto ? "Automatic cutoff" : "Cutoff"}: ${cutoff}`;
				});
			},
		}),
		"photo-to-sketch": effectTool({
			action: "Make sketch",
			fields: [
				choice("style", "Style", [PENCIL, COLORED_PENCIL]),
				number("detail", "Stroke width (1 = fine, 10 = broad)", 4, 1, 10),
				number("darkness", "Stroke darkness (%)", 100, 20, 400, 10),
				number("shading", "Shading of dark areas (%)", 25, 0, 100),
			],
			suffix: "-sketch",
			prepare(values) {
				const detail = within(values.detail, "stroke width", 1, 10);
				const darkness = within(values.darkness, "stroke darkness", 20, 400) / 100;
				const shading = within(values.shading, "shading", 0, 100) / 100;
				return onPixels((pixels) => pencilSketch(pixels, { radius: sketchRadius(pixels, detail), darkness, shading, color: values.style === COLORED_PENCIL }));
			},
		}),
		"vignette-effect": effectTool({
			action: "Add vignette",
			fields: [amount("Strength in the corners (%)", 60), number("clear", "Untouched center (%)", 40, 0, 95), color("edge", "Edge color", "#000000")],
			suffix: "-vignette",
			prepare(values) {
				const options = { amount: within(values.amount, "strength", 0, 100) / 100, clear: within(values.clear, "center size", 0, 95) / 100, color: rgb(values.edge, "edge color") };
				return onPixels((pixels) => vignette(pixels, options));
			},
		}),
		"sharpen-image": effectTool({
			action: "Sharpen",
			fields: [
				number("amount", "Amount (%)", 100, 0, 500, 10),
				number("radius", "Radius (px)", 1, 0.3, 20, 0.1),
				number("ignore", "Leave differences below (0-255)", 2, 0, 255),
			],
			suffix: "-sharpen",
			prepare(values) {
				const options = { amount: within(values.amount, "amount", 0, 500) / 100, radius: within(values.radius, "radius", 0.3, 20), ignore: within(values.ignore, "smallest difference", 0, 255) };
				return onPixels((pixels) => unsharpMask(pixels, options));
			},
		}),
		"blur-image": effectTool({
			action: "Blur image",
			note: "This blurs the whole picture for looks. It does not protect private text: blurred names and numbers can sometimes be worked out again. To hide something, cover it with a solid box in an image redaction tool instead.",
			fields: [number("blur", "Blur radius (px)", 6, 0.1, 200, 0.5)],
			suffix: "-blurred",
			prepare(values) {
				const radius = within(values.blur, "blur radius", 0.1, 200);
				return onPixels((pixels) => gaussianBlur(pixels, radius));
			},
		}),
		"halftone-generator": effectTool({
			action: "Make halftone",
			fields: [
				spacing,
				number("angle", "Screen angle (degrees)", 45, 0, 90),
				choice("inks", "Inks", [ONE_INK, FOUR_INKS]),
				contrast(),
				color("fill", "Dot color (one ink)", "#101010"),
				color("background", "Background", "#ffffff"),
				flag("clear", "Transparent background"),
			],
			suffix: "-halftone",
			format: "PNG",
			prepare(values) {
				const options = {
					spacing: within(values.block, "dot spacing", 3, 200),
					angle: within(values.angle, "screen angle", 0, 90),
					contrast: within(values.contrast, "contrast", 0, 300),
					inks: values.inks === FOUR_INKS ? INKS : [["gray", css(rgb(values.fill, "dot color")), 0]],
					background: values.clear ? null : css(rgb(values.background, "background color")),
				};
				return (image) => halftone(image, options);
			},
		}),
		"image-effects": effectTool({
			action: "Apply effect",
			fields: [
				choice("effect", "Effect", EFFECTS),
				only(amount("Amount (%)", 50), "Sepia", "Threshold", "Emboss", "Edges", "Sketch", "Tint", "Vignette", "Grain", "Sharpen", "Solarize", "Blur", "Hue shift"),
				only(color("shadows", "Duotone: shadows", "#190f3a"), "Duotone"),
				only(color("highlights", "Duotone: highlights", "#ffe18c"), "Duotone"),
				only(number("levels", "Posterize: levels", 4, 2, 32), "Posterize"),
				only(number("gamma", "Gamma: value (above 1 brightens)", 1.4, 0.1, 5, 0.1), "Gamma"),
				only(color("tint", "Tint: color", "#b470ff"), "Tint"),
				only(number("block", "Halftone and Pixel art: block size (px)", 12, 3, 200), "Halftone", "Pixel art"),
			],
			suffix: "-effect",
			prepare(values) {
				const effect = EFFECTS.includes(values.effect) ? values.effect : EFFECTS[0];
				const share = () => within(values.amount, "amount", 0, 100) / 100;
				const size = () => within(values.block, "block size", 3, 200);
				switch (effect) {
					case "Sepia": { const strength = share(); return onPixels((pixels) => sepia(pixels, strength)); }
					case "Invert": return onPixels(invertColors);
					case "Duotone": {
						const options = { shadows: rgb(values.shadows, "shadow color"), highlights: rgb(values.highlights, "highlight color") };
						return onPixels((pixels) => duotone(pixels, options));
					}
					case "Posterize": { const levels = Math.round(within(values.levels, "number of levels", 2, 32)); return onPixels((pixels) => posterize(pixels, levels)); }
					case "Threshold": { const cutoff = share() * 255; return onPixels((pixels) => threshold(pixels, { cutoff })); }
					case "Emboss": { const strength = 1 + share() * 3; return onPixels((pixels) => emboss(pixels, strength)); }
					case "Edges": { const strength = share() * 4; return onPixels((pixels) => sobelEdges(pixels, { strength })); }
					case "Sketch": { const darkness = share() * 2; return onPixels((pixels) => pencilSketch(pixels, { radius: sketchRadius(pixels, 4), darkness, shading: 0.25 })); }
					case "Tint": { const tone = rgb(values.tint, "tint color"); const strength = share(); return onPixels((pixels) => tint(pixels, tone, strength)); }
					case "Vignette": { const strength = share(); return onPixels((pixels) => vignette(pixels, { amount: strength })); }
					case "Grain": { const strength = share() * 100; return onPixels((pixels) => addFilmGrain(pixels, { amount: strength })); }
					case "Sharpen": { const strength = share() * 2; return onPixels((pixels) => unsharpMask(pixels, { amount: strength, radius: 1 })); }
					case "Gamma": { const gamma = within(values.gamma, "gamma", 0.1, 5); return onPixels((pixels) => applyGamma(pixels, gamma)); }
					case "Solarize": { const cutoff = share() * 255; return onPixels((pixels) => solarize(pixels, cutoff)); }
					case "Halftone": { const gap = size(); return (image) => halftone(image, { spacing: gap, angle: 45, contrast: 100, inks: [["gray", "#101010", 0]], background: "#ffffff" }); }
					case "Pixel art": { const block = size(); return (image) => ({ surface: pixelate(image, { block }) }); }
					case "Blur": { const radius = share() * 25; return onPixels((pixels) => gaussianBlur(pixels, radius)); }
					case "Hue shift": { const degrees = share() * 360; return onPixels((pixels) => rotateHueKeepingBrightness(pixels, degrees)); }
					case "Warm": return onPixels((pixels) => applySteps(pixels, LOOKS.Warm));
					default: return onPixels((pixels) => toGrayscale(pixels));
				}
			},
		}),
	};
}

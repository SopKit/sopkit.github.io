// Per-pixel image maths used by the colour-blindness, hue, gamma, edge and grain
// tools. Everything here works on plain RGBA arrays so it can be unit tested.

export type RgbaArray = Uint8ClampedArray | Uint8Array;

export interface PixelImage {
	data: RgbaArray;
	width: number;
	height: number;
}

/* -------------------------------------------------------------- colour vision */

export type CvdType = "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

/**
 * Simulation matrices for severities 0.1 to 1.0 in steps of 0.1, row-major, for
 * linear RGB. Copied from Table 1 of Machado, Oliveira and Fernandes, "A
 * Physiologically-based Model for Simulation of Color Vision Deficiency",
 * IEEE TVCG 15(6), 2009.
 */
export const CVD_MATRICES: Record<Exclude<CvdType, "achromatopsia">, number[][]> = {
	protanopia: [
		[.856167, .182038, -.038205, .029342, .955115, .015544, -.00288, -.001563, 1.004443],
		[.734766, .334872, -.069637, .05184, .919198, .028963, -.004928, -.004209, 1.009137],
		[.630323, .465641, -.095964, .069181, .890046, .040773, -.006308, -.007724, 1.014032],
		[.539009, .579343, -.118352, .082546, .866121, .051332, -.007136, -.011959, 1.019095],
		[.458064, .679578, -.137642, .092785, .846313, .060902, -.007494, -.016807, 1.024301],
		[.38545, .769005, -.154455, .100526, .829802, .069673, -.007442, -.02219, 1.029632],
		[.319627, .849633, -.169261, .106241, .815969, .07779, -.007025, -.028051, 1.035076],
		[.259411, .923008, -.18242, .110296, .80434, .085364, -.006276, -.034346, 1.040622],
		[.203876, .990338, -.194214, .112975, .794542, .092483, -.005222, -.041043, 1.046265],
		[.152286, 1.052583, -.204868, .114503, .786281, .099216, -.003882, -.048116, 1.051998],
	],
	deuteranopia: [
		[.866435, .177704, -.044139, .049567, .939063, .01137, -.003453, .007233, .99622],
		[.760729, .319078, -.079807, .090568, .889315, .020117, -.006027, .013325, .992702],
		[.675425, .43385, -.109275, .125303, .847755, .026942, -.00795, .018572, .989378],
		[.605511, .52856, -.134071, .155318, .812366, .032316, -.009376, .023176, .9862],
		[.547494, .607765, -.155259, .181692, .781742, .036566, -.01041, .027275, .983136],
		[.498864, .674741, -.173604, .205199, .754872, .039929, -.011131, .030969, .980162],
		[.457771, .731899, -.18967, .226409, .731012, .042579, -.011595, .034333, .977261],
		[.422823, .781057, -.203881, .245752, .709602, .044646, -.011843, .037423, .974421],
		[.392952, .82361, -.216562, .263559, .69021, .046232, -.01191, .040281, .97163],
		[.367322, .860646, -.227968, .280085, .672501, .047413, -.01182, .04294, .968881],
	],
	tritanopia: [
		[.92667, .092514, -.019184, .021191, .964503, .014306, .008437, .054813, .93675],
		[.89572, .13333, -.02905, .029997, .9454, .024603, .013027, .104707, .882266],
		[.905871, .127791, -.033662, .026856, .941251, .031893, .01341, .148296, .838294],
		[.948035, .08949, -.037526, .014364, .946792, .038844, .010853, .193991, .795156],
		[1.017277, .027029, -.044306, -.006113, .958479, .047634, .006379, .248708, .744913],
		[1.104996, -.046633, -.058363, -.032137, .971635, .060503, .001336, .317922, .680742],
		[1.193214, -.109812, -.083402, -.058496, .97941, .079086, -.002346, .403492, .598854],
		[1.257728, -.139648, -.118081, -.078003, .975409, .102594, -.003316, .501214, .502102],
		[1.278864, -.125333, -.153531, -.084748, .957674, .127074, -.000989, .601151, .399838],
		[1.255528, -.076749, -.178779, -.078411, .930809, .147602, .004733, .691367, .3039],
	],
};

const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** Relative luminance weights of linear sRGB, repeated for each output channel. */
const LUMINANCE = [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722];

const mix = (a: number[], b: number[], t: number) => a.map((value, index) => value + (b[index] - value) * t);

/** Matrix for a severity from 0 to 1. In-between values are interpolated, as the authors suggest. */
export function cvdMatrix(type: CvdType, severity = 1): number[] {
	const amount = Math.min(1, Math.max(0, severity));
	if (type === "achromatopsia") return mix(IDENTITY, LUMINANCE, amount);
	const steps = [IDENTITY, ...CVD_MATRICES[type]];
	const position = amount * 10;
	const lower = Math.min(9, Math.floor(position));
	return mix(steps[lower], steps[lower + 1], position - lower);
}

const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toEncoded = (value: number) => (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055);

const LINEAR = Float64Array.from({ length: 256 }, (_, index) => toLinear(index / 255));

// Linear light in 65,536 steps to an sRGB byte. Built on first use; far faster than a power per channel.
let encodeTable: Uint8Array | null = null;
const getEncodeTable = () => {
	encodeTable ??= Uint8Array.from({ length: 65536 }, (_, index) => Math.round(255 * toEncoded(index / 65535)));
	return encodeTable;
};

export function simulateColorBlindness({ data }: { data: RgbaArray }, type: CvdType, severity = 1): void {
	const m = cvdMatrix(type, severity);
	const table = getEncodeTable();
	const encode = (value: number) => table[value <= 0 ? 0 : value >= 1 ? 65535 : Math.round(value * 65535)];
	for (let i = 0; i < data.length; i += 4) {
		const r = LINEAR[data[i]];
		const g = LINEAR[data[i + 1]];
		const b = LINEAR[data[i + 2]];
		data[i] = encode(m[0] * r + m[1] * g + m[2] * b);
		data[i + 1] = encode(m[3] * r + m[4] * g + m[5] * b);
		data[i + 2] = encode(m[6] * r + m[7] * g + m[8] * b);
	}
}

/* ------------------------------------------------------------------------ hue */

/** The matrix that CSS hue-rotate() uses (Filter Effects Module Level 1). Works on sRGB values. */
export function hueRotateMatrix(degrees: number): number[] {
	const c = Math.cos((degrees * Math.PI) / 180);
	const s = Math.sin((degrees * Math.PI) / 180);
	return [
		0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
		0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
		0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
	];
}

const byte = (value: number) => (value <= 0 ? 0 : value >= 255 ? 255 : Math.round(value));

export function rotateHueKeepingBrightness({ data }: { data: RgbaArray }, degrees: number): void {
	const m = hueRotateMatrix(degrees);
	for (let i = 0; i < data.length; i += 4) {
		const r = data[i];
		const g = data[i + 1];
		const b = data[i + 2];
		data[i] = byte(m[0] * r + m[1] * g + m[2] * b);
		data[i + 1] = byte(m[3] * r + m[4] * g + m[5] * b);
		data[i + 2] = byte(m[6] * r + m[7] * g + m[8] * b);
	}
}

/** Adds degrees to the H of HSL and leaves S and L alone, so pure red + 120 is pure green. */
export function rotateHueHsl({ data }: { data: RgbaArray }, degrees: number): void {
	const turn = ((((degrees / 60) % 6) + 6) % 6);
	for (let i = 0; i < data.length; i += 4) {
		const r = data[i];
		const g = data[i + 1];
		const b = data[i + 2];
		const max = Math.max(r, g, b);
		const min = Math.min(r, g, b);
		const chroma = max - min;
		if (chroma === 0) continue;
		let h = max === r ? (g - b) / chroma : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
		h = (h + turn + 6) % 6;
		// Same max and min (so same S and L), channels re-dealt for the new hue.
		const middle = min + chroma * (1 - Math.abs((h % 2) - 1));
		const sector = Math.floor(h);
		const [nr, ng, nb] =
			sector === 0 ? [max, middle, min]
			: sector === 1 ? [middle, max, min]
			: sector === 2 ? [min, max, middle]
			: sector === 3 ? [min, middle, max]
			: sector === 4 ? [middle, min, max]
			: [max, min, middle];
		data[i] = byte(nr);
		data[i + 1] = byte(ng);
		data[i + 2] = byte(nb);
	}
}

/* ---------------------------------------------------------------------- gamma */

/** output = 255 x (input / 255) ^ (1 / gamma), so gamma above 1 brightens. */
export function gammaTable(gamma: number): Uint8Array {
	if (!(gamma > 0) || !Number.isFinite(gamma)) throw new Error("Gamma must be greater than 0.");
	return Uint8Array.from({ length: 256 }, (_, value) => Math.round(255 * (value / 255) ** (1 / gamma)));
}

export function applyGamma({ data }: { data: RgbaArray }, gamma: number): void {
	const table = gammaTable(gamma);
	for (let i = 0; i < data.length; i += 4) {
		data[i] = table[data[i]];
		data[i + 1] = table[data[i + 1]];
		data[i + 2] = table[data[i + 2]];
	}
}

/* ---------------------------------------------------------------------- edges */

export type EdgeStyle = "white-on-black" | "black-on-white" | "transparent";

export interface EdgeOptions {
	/** Multiplier for the edge brightness; 1 maps a hard black-to-white step to 255. */
	strength?: number;
	/** Edges weaker than this (0-255, before the multiplier) become background. */
	threshold?: number;
	style?: EdgeStyle;
}

/** Sobel gradient magnitude of the brightness channel. Border pixels repeat their edge row or column. */
export function sobelEdges(image: PixelImage, { strength = 1, threshold = 0, style = "white-on-black" }: EdgeOptions = {}): void {
	const { data, width, height } = image;
	const light = new Float32Array(width * height);
	for (let i = 0, p = 0; i < data.length; i += 4, p++) {
		const alpha = data[i + 3] / 255;
		light[p] = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) * alpha + 255 * (1 - alpha);
	}
	for (let y = 0; y < height; y++) {
		const up = Math.max(0, y - 1) * width;
		const row = y * width;
		const down = Math.min(height - 1, y + 1) * width;
		for (let x = 0; x < width; x++) {
			const left = Math.max(0, x - 1);
			const right = Math.min(width - 1, x + 1);
			const gx =
				light[up + right] + 2 * light[row + right] + light[down + right] -
				light[up + left] - 2 * light[row + left] - light[down + left];
			const gy =
				light[down + left] + 2 * light[down + x] + light[down + right] -
				light[up + left] - 2 * light[up + x] - light[up + right];
			const magnitude = Math.hypot(gx, gy) / 4;
			const edge = magnitude < threshold ? 0 : byte(magnitude * strength);
			const i = (row + x) * 4;
			if (style === "transparent") {
				data[i] = data[i + 1] = data[i + 2] = 0;
				data[i + 3] = edge;
			} else {
				data[i] = data[i + 1] = data[i + 2] = style === "white-on-black" ? edge : 255 - edge;
				data[i + 3] = 255;
			}
		}
	}
}

/* ---------------------------------------------------------------------- grain */

export interface GrainOptions {
	/** 0 to 100. 100 is a standard deviation of 48 levels in the mid-tones. */
	amount: number;
	/** Width of one grain in pixels. */
	size?: number;
	/** Give red, green and blue their own noise instead of one shared value. */
	color?: boolean;
	random?: () => number;
}

const GAUSS_SIZE = 65536;

function gaussianTable(random: () => number): Float32Array {
	const table = new Float32Array(GAUSS_SIZE);
	for (let i = 0; i < GAUSS_SIZE; i += 2) {
		const radius = Math.sqrt(-2 * Math.log(1 - random()));
		const angle = 2 * Math.PI * random();
		table[i] = radius * Math.cos(angle);
		table[i + 1] = radius * Math.sin(angle);
	}
	return table;
}

/**
 * Gaussian noise (mean 0, standard deviation 1) with grains `size` pixels wide.
 * The noise grid wraps, so the field tiles without a seam.
 */
function noisePlane(width: number, height: number, size: number, next: () => number): (x: number, y: number) => number {
	if (size <= 1) return next;
	const columns = Math.max(1, Math.round(width / size));
	const rows = Math.max(1, Math.round(height / size));
	const grid = Float32Array.from({ length: columns * rows }, next);
	return (x, y) => {
		const gx = (x * columns) / width;
		const gy = (y * rows) / height;
		const x0 = Math.floor(gx);
		const y0 = Math.floor(gy);
		const fx = gx - x0;
		const fy = gy - y0;
		const x1 = (x0 + 1) % columns;
		const row0 = y0 * columns;
		const row1 = ((y0 + 1) % rows) * columns;
		const top = grid[row0 + x0] * (1 - fx) + grid[row0 + x1] * fx;
		const bottom = grid[row1 + x0] * (1 - fx) + grid[row1 + x1] * fx;
		// Blending neighbours shrinks the spread; dividing by the length of the weights restores it at every pixel.
		return (top * (1 - fy) + bottom * fy) / Math.sqrt(((1 - fx) ** 2 + fx ** 2) * ((1 - fy) ** 2 + fy ** 2));
	};
}

/** Grain is strongest in the mid-tones and falls to 30% of that in pure black and white. */
export const grainWeight = (light: number) => 0.3 + 0.7 * 4 * light * (1 - light);

export function addFilmGrain(image: PixelImage, { amount, size = 1, color = false, random = Math.random }: GrainOptions): void {
	const { data, width, height } = image;
	const deviation = (Math.min(100, Math.max(0, amount)) / 100) * 48;
	if (deviation === 0) return;
	const gauss = gaussianTable(random);
	const next = () => gauss[Math.floor(random() * GAUSS_SIZE)];
	const planes = Array.from({ length: color ? 3 : 1 }, () => noisePlane(width, height, size, next));
	for (let y = 0, i = 0; y < height; y++) {
		for (let x = 0; x < width; x++, i += 4) {
			const light = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
			const weight = deviation * grainWeight(light);
			let change = planes[0](x, y) * weight;
			for (let channel = 0; channel < 3; channel++) {
				if (color && channel > 0) change = planes[channel](x, y) * weight;
				data[i + channel] = byte(data[i + channel] + change);
			}
		}
	}
}

/** Small repeatable random generator (mulberry32): the same seed always gives the same texture. */
export function seededRandom(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export interface NoiseTextureOptions {
	width: number;
	height: number;
	/** Background as [red, green, blue]. Ignored when transparent. */
	base: [number, number, number];
	/** 0 to 100. 100 is a standard deviation of 64 levels, or of 64/255 opacity when transparent. */
	strength: number;
	size?: number;
	color?: boolean;
	transparent?: boolean;
	seed: number;
}

/** RGBA pixels of a seamless noise tile. */
export function noiseTexture(options: NoiseTextureOptions): Uint8ClampedArray {
	const { width, height, base, strength, size = 1, color = false, transparent = false, seed } = options;
	const random = seededRandom(seed);
	const gauss = gaussianTable(random);
	const next = () => gauss[Math.floor(random() * GAUSS_SIZE)];
	const planes = Array.from({ length: color ? 3 : 1 }, () => noisePlane(width, height, size, next));
	const deviation = (strength / 100) * 64;
	const data = new Uint8ClampedArray(width * height * 4);
	for (let y = 0, i = 0; y < height; y++) {
		for (let x = 0; x < width; x++, i += 4) {
			const first = planes[0](x, y) * deviation;
			const second = color ? planes[1](x, y) * deviation : first;
			const third = color ? planes[2](x, y) * deviation : first;
			if (transparent) {
				// Light grains are white (or their own colour), dark grains black; the size of the change becomes opacity.
				const strongest = Math.max(Math.abs(first), Math.abs(second), Math.abs(third));
				data[i] = first > 0 ? 255 : 0;
				data[i + 1] = second > 0 ? 255 : 0;
				data[i + 2] = third > 0 ? 255 : 0;
				data[i + 3] = byte(strongest);
			} else {
				data[i] = byte(base[0] + first);
				data[i + 1] = byte(base[1] + second);
				data[i + 2] = byte(base[2] + third);
				data[i + 3] = 255;
			}
		}
	}
	return data;
}

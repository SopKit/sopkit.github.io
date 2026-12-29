// Shortens SVG path data without moving any point by more than the rounding step.
// Positions are tracked in absolute units, so rounding errors never add up along
// a long relative path.

const ARG_COUNT: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
const NUMBER = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;

/** Shortest text for a number at a fixed number of decimals: 0.50 -> .5, -0.0 -> 0. */
export function shortNumber(value: number, decimals: number): string {
	let text = value.toFixed(decimals);
	if (text.includes(".")) text = text.replace(/\.?0+$/, "");
	if (text === "-0" || text === "") return "0";
	return text.replace(/^(-?)0\./, "$1.");
}

interface Segment {
	command: string;
	args: number[];
}

/** Returns null when the data is not valid; the caller then leaves the attribute alone. */
export function parsePath(data: string): Segment[] | null {
	const segments: Segment[] = [];
	let position = 0;
	let command = "";
	const skip = () => {
		while (position < data.length && /[\s,]/.test(data[position])) position++;
	};
	const readNumber = () => {
		skip();
		NUMBER.lastIndex = position;
		const match = NUMBER.exec(data);
		if (!match) return null;
		position = NUMBER.lastIndex;
		return Number(match[0]);
	};
	const readFlag = () => {
		skip();
		const flag = data[position];
		if (flag !== "0" && flag !== "1") return null;
		position++;
		return Number(flag);
	};
	for (;;) {
		skip();
		if (position >= data.length) break;
		const letter = data[position];
		if (/[a-zA-Z]/.test(letter)) {
			if (!(letter.toLowerCase() in ARG_COUNT)) return null;
			command = letter;
			position++;
		} else if (command === "" || command.toLowerCase() === "z") return null;
		const count = ARG_COUNT[command.toLowerCase()];
		const args: number[] = [];
		for (let index = 0; index < count; index++) {
			const isFlag = command.toLowerCase() === "a" && (index === 3 || index === 4);
			const value = isFlag ? readFlag() : readNumber();
			if (value === null || !Number.isFinite(value)) return null;
			args.push(value);
		}
		if (segments.length === 0 && command.toLowerCase() !== "m") return null;
		segments.push({ command, args });
		// Coordinates that follow a moveto without a letter are linetos.
		if (command === "M") command = "L";
		else if (command === "m") command = "l";
	}
	return segments;
}

const joinNumbers = (numbers: string[]) =>
	numbers.reduce((text, number) => (text === "" || number.startsWith("-") ? text + number : `${text} ${number}`), "");

/**
 * How much of the ellipse an arc needs: 1 when the end points are a full diameter apart
 * (a half turn), less when they are closer, more when the radii are too small to reach.
 */
function arcReach([rx, ry, rotation]: number[], dx: number, dy: number): number {
	if (rx === 0 || ry === 0) return 0;
	const angle = (rotation * Math.PI) / 180;
	const u = (Math.cos(angle) * dx + Math.sin(angle) * dy) / 2;
	const v = (-Math.sin(angle) * dx + Math.cos(angle) * dy) / 2;
	return (u / rx) ** 2 + (v / ry) ** 2;
}

/** Rewrites path data with the given number of decimals. Invalid data comes back unchanged. */
export function minifyPath(data: string, decimals = 3): string {
	const segments = parsePath(data);
	if (!segments || segments.length === 0) return data;
	const step = 10 ** -decimals;
	// True pen position, and the position the shortened path has really reached.
	let x = 0, y = 0, startX = 0, startY = 0;
	let penX = 0, penY = 0, penStartX = 0, penStartY = 0;
	// After a delicate arc the pen sits on a finer grid, so the next relative step needs the same decimals.
	let extraPlaces = false;
	const penPlaces = (places: number) => (extraPlaces ? Math.max(places, decimals + 2) : places);
	let output = "";
	let previous = "";
	for (const { command, args } of segments) {
		const kind = command.toLowerCase();
		const relative = command === kind;
		// Decimals for this segment; delicate arcs get two more.
		let places = decimals;
		if (kind === "z") {
			output += "z";
			previous = "z";
			x = startX; y = startY; penX = penStartX; penY = penStartY;
			extraPlaces = false;
			continue;
		}
		const baseX = relative ? x : 0;
		const baseY = relative ? y : 0;
		// Every coordinate as [axis, absolute value]; arcs also carry radii, rotation and flags.
		let shape = kind;
		let extra: string[] = [];
		let points: Array<["x" | "y", number]> = [];
		if (kind === "h") points = [["x", baseX + args[0]]];
		else if (kind === "v") points = [["y", baseY + args[0]]];
		else {
			const coordinates = kind === "a" ? args.slice(5) : args;
			points = coordinates.map((value, index) => (index % 2 === 0 ? ["x", baseX + value] : ["y", baseY + value]));
			if (kind === "a") {
				const reach = arcReach(args, points[0][1] - x, points[1][1] - y);
				const radius = Math.max(Math.abs(args[0]), Math.abs(args[1]));
				let radii = [shortNumber(args[0], decimals + 1), shortNumber(args[1], decimals + 1)];
				if (radius * Math.sqrt(Math.max(0, 1 - reach)) < step && Math.min(Math.abs(args[0]), Math.abs(args[1])) > 10 * step) {
					// A half circle: its centre swings a long way when the radius is a hair too big for the
					// rounded end points. A hair too small is safe, because renderers scale it up to fit.
					radii = args.slice(0, 2).map((value) => shortNumber(Math.floor((Math.abs(value) - step) / step) * step, decimals));
				} else if (reach > 0.95) {
					places = decimals + 2;
					radii = args.slice(0, 2).map((value) => shortNumber(value, decimals + 3));
				}
				extra = [...radii, shortNumber(args[2], decimals + 1), String(args[3]), String(args[4])];
			}
		}
		const round = (value: number) => Number(value.toFixed(places));
		const lastX = points.filter(([axis]) => axis === "x").pop()?.[1] ?? x;
		const lastY = points.filter(([axis]) => axis === "y").pop()?.[1] ?? y;
		if (kind === "l" && round(lastY) === penY && round(lastX) !== penX) {
			shape = "h";
			points = [["x", lastX]];
		} else if (kind === "l" && round(lastX) === penX && round(lastY) !== penY) {
			shape = "v";
			points = [["y", lastY]];
		}
		const absolute = joinNumbers([...extra, ...points.map(([, value]) => shortNumber(value, places))]);
		const shifted = joinNumbers([
			...extra,
			...points.map(([axis, value]) => shortNumber(round(value) - (axis === "x" ? penX : penY), penPlaces(places))),
		]);
		const write = (letter: string, text: string) => {
			// A repeated letter can be left out, except after a moveto, where bare numbers mean lineto.
			const implied = previous === letter && letter.toLowerCase() !== "m";
			return implied ? (text.startsWith("-") ? text : ` ${text}`) : letter + text;
		};
		const absoluteText = write(shape.toUpperCase(), absolute);
		const relativeText = write(shape, shifted);
		// The first moveto stays absolute: a leading "m" is legal but some importers mishandle it.
		const useRelative = output !== "" && relativeText.length < absoluteText.length;
		output += useRelative ? relativeText : absoluteText;
		previous = useRelative ? shape : shape.toUpperCase();
		x = lastX;
		y = lastY;
		if (kind !== "v") penX = round(lastX);
		if (kind !== "h") penY = round(lastY);
		extraPlaces = places > decimals || (extraPlaces && (kind === "h" || kind === "v"));
		if (kind === "m") {
			startX = x; startY = y; penStartX = penX; penStartY = penY;
		}
	}
	return output;
}

/** Rounds every number in a list such as points="0.123456,4 ..." . */
export function minifyNumberList(value: string, decimals = 3): string {
	const numbers = value.trim().split(/\s*,\s*|\s+/).map(Number);
	if (numbers.length === 0 || numbers.some((number) => !Number.isFinite(number))) return value;
	return joinNumbers(numbers.map((number) => shortNumber(number, decimals)));
}

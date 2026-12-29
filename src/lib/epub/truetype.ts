/**
 * Minimal TrueType reader and subsetter, enough to embed a font in a PDF as a
 * CIDFontType2 with Identity-H encoding. Glyph numbers stay the same; glyphs the
 * book does not use are emptied, which keeps the embedded font small.
 */

export class TrueTypeFont {
	readonly unitsPerEm: number;
	readonly ascent: number;
	readonly descent: number;
	readonly bbox: [number, number, number, number];
	readonly italicAngle: number;
	readonly capHeight: number;
	readonly glyphCount: number;
	private readonly view: DataView;
	private readonly tables = new Map<string, { offset: number; length: number }>();
	private readonly glyphs = new Map<number, number>();
	private readonly longMetrics: number;
	private readonly longLoca: boolean;

	constructor(private readonly bytes: Uint8Array) {
		this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const count = this.view.getUint16(4);
		for (let i = 0; i < count; i++) {
			const at = 12 + i * 16;
			const tag = String.fromCharCode(...bytes.subarray(at, at + 4));
			this.tables.set(tag, { offset: this.view.getUint32(at + 8), length: this.view.getUint32(at + 12) });
		}
		const head = this.at("head");
		this.unitsPerEm = this.view.getUint16(head + 18);
		this.bbox = [0, 1, 2, 3].map((i) => this.view.getInt16(head + 36 + i * 2)) as [number, number, number, number];
		this.longLoca = this.view.getInt16(head + 50) === 1;
		const hhea = this.at("hhea");
		this.ascent = this.view.getInt16(hhea + 4);
		this.descent = this.view.getInt16(hhea + 6);
		this.longMetrics = this.view.getUint16(hhea + 34);
		this.glyphCount = this.view.getUint16(this.at("maxp") + 4);
		this.italicAngle = this.view.getInt32(this.at("post") + 4) / 65536;
		const os2 = this.tables.get("OS/2");
		this.capHeight = os2 && this.view.getUint16(os2.offset) >= 2 ? this.view.getInt16(os2.offset + 88) : Math.round(this.ascent * 0.8);
		this.readCmap();
	}

	private at(tag: string): number {
		const table = this.tables.get(tag);
		if (!table) throw new Error(`Font table ${tag} is missing`);
		return table.offset;
	}

	private readCmap(): void {
		const cmap = this.at("cmap");
		const count = this.view.getUint16(cmap + 2);
		for (let i = 0; i < count; i++) {
			const platform = this.view.getUint16(cmap + 4 + i * 8);
			const encoding = this.view.getUint16(cmap + 6 + i * 8);
			const start = cmap + this.view.getUint32(cmap + 8 + i * 8);
			if (platform === 3 && encoding === 1 && this.view.getUint16(start) === 4) this.readFormat4(start);
		}
	}

	private readFormat4(start: number): void {
		const segments = this.view.getUint16(start + 6) / 2;
		const ends = start + 14;
		const starts = ends + segments * 2 + 2;
		const deltas = starts + segments * 2;
		const ranges = deltas + segments * 2;
		for (let s = 0; s < segments; s++) {
			const end = this.view.getUint16(ends + s * 2);
			const first = this.view.getUint16(starts + s * 2);
			const delta = this.view.getUint16(deltas + s * 2);
			const range = this.view.getUint16(ranges + s * 2);
			for (let c = first; c <= end && c !== 0xffff; c++) {
				let glyph: number;
				if (range === 0) glyph = (c + delta) & 0xffff;
				else {
					glyph = this.view.getUint16(ranges + s * 2 + range + (c - first) * 2);
					if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
				}
				if (glyph !== 0) this.glyphs.set(c, glyph);
			}
		}
	}

	/** Glyph number for a character, or 0 when the font has none. */
	glyphFor(codePoint: number): number {
		return this.glyphs.get(codePoint) ?? 0;
	}

	/** Advance width in thousandths of the font size. */
	advance(glyph: number): number {
		const index = Math.min(glyph, this.longMetrics - 1);
		return (this.view.getUint16(this.at("hmtx") + index * 4) * 1000) / this.unitsPerEm;
	}

	private glyphRange(glyph: number): [number, number] {
		const loca = this.at("loca");
		const read = (i: number) => (this.longLoca ? this.view.getUint32(loca + i * 4) : this.view.getUint16(loca + i * 2) * 2);
		return [read(glyph), read(glyph + 1)];
	}

	/** Adds the parts of accented letters, which point at other glyphs. */
	private withComponents(used: Iterable<number>): Set<number> {
		const all = new Set<number>([0]);
		const queue = [...used];
		const glyf = this.at("glyf");
		while (queue.length > 0) {
			const glyph = queue.pop();
			if (all.has(glyph) && glyph !== 0) continue;
			all.add(glyph);
			const [from, to] = this.glyphRange(glyph);
			if (to - from < 10 || this.view.getInt16(glyf + from) >= 0) continue;
			let at = glyf + from + 10;
			for (;;) {
				const flags = this.view.getUint16(at);
				const part = this.view.getUint16(at + 2);
				if (!all.has(part)) queue.push(part);
				at += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0);
				if (!(flags & 0x20)) break;
			}
		}
		return all;
	}

	/** Builds a font file with only the given glyphs filled in. */
	subset(used: Iterable<number>): Uint8Array {
		const keep = this.withComponents(used);
		const glyf = this.at("glyf");
		const loca = new Uint8Array((this.glyphCount + 1) * 4);
		const locaView = new DataView(loca.buffer);
		const pieces: { at: number; data: Uint8Array }[] = [];
		let size = 0;
		for (let glyph = 0; glyph < this.glyphCount; glyph++) {
			locaView.setUint32(glyph * 4, size);
			if (!keep.has(glyph)) continue;
			const [from, to] = this.glyphRange(glyph);
			pieces.push({ at: size, data: this.bytes.subarray(glyf + from, glyf + to) });
			size += (to - from + 3) & ~3;
		}
		locaView.setUint32(this.glyphCount * 4, size);
		const outlines = new Uint8Array(size);
		for (const piece of pieces) outlines.set(piece.data, piece.at);

		const head = this.copy("head");
		new DataView(head.buffer).setInt16(50, 1);
		const out: [string, Uint8Array][] = [];
		for (const tag of ["cvt ", "fpgm"]) if (this.tables.has(tag)) out.push([tag, this.copy(tag)]);
		out.push(["glyf", outlines], ["head", head], ["hhea", this.copy("hhea")], ["hmtx", this.copy("hmtx")], ["loca", loca], ["maxp", this.copy("maxp")]);
		if (this.tables.has("prep")) out.push(["prep", this.copy("prep")]);
		return buildFontFile(out);
	}

	private copy(tag: string): Uint8Array {
		const table = this.tables.get(tag);
		return this.bytes.slice(table.offset, table.offset + table.length);
	}
}

function checksum(data: Uint8Array): number {
	let sum = 0;
	for (let i = 0; i < data.length; i += 4) {
		sum = (sum + (((data[i] << 24) | ((data[i + 1] ?? 0) << 16) | ((data[i + 2] ?? 0) << 8) | (data[i + 3] ?? 0)) >>> 0)) >>> 0;
	}
	return sum;
}

function buildFontFile(tables: [string, Uint8Array][]): Uint8Array {
	const headerSize = 12 + tables.length * 16;
	const total = tables.reduce((n, [, data]) => n + ((data.length + 3) & ~3), headerSize);
	const out = new Uint8Array(total);
	const view = new DataView(out.buffer);
	const power = Math.floor(Math.log2(tables.length));
	view.setUint32(0, 0x00010000);
	view.setUint16(4, tables.length);
	view.setUint16(6, 2 ** power * 16);
	view.setUint16(8, power);
	view.setUint16(10, tables.length * 16 - 2 ** power * 16);
	let at = headerSize;
	tables.forEach(([tag, data], i) => {
		const record = 12 + i * 16;
		for (let c = 0; c < 4; c++) out[record + c] = tag.charCodeAt(c);
		view.setUint32(record + 4, checksum(data));
		view.setUint32(record + 8, at);
		view.setUint32(record + 12, data.length);
		out.set(data, at);
		at += (data.length + 3) & ~3;
	});
	return out;
}

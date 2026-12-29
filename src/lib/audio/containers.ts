/**
 * Reads just enough of an audio or video file to know what sound it holds: the container, the codec, the sample rate
 * and the channel count. It also cuts the AAC track out of MP4, MOV and MKV files without reading the picture.
 *
 * Browsers only say "could not decode". This module lets the audio tools say why, keep the source sample rate, and work
 * around two browser limits: files too large to load whole, and AAC in Matroska, where Chromium shortens every packet.
 */

export type SoundTrack = {
	/** Short codec name shown to people, such as "AAC" or "Dolby Digital (AC-3)". */
	codec: string;
	rate?: number;
	channels?: number;
};

export type PictureTrack = {
	/** Short codec name, such as "H.264 (AVC)". */
	codec: string;
	/** Size as stored, before the player turns the picture. */
	width?: number;
	height?: number;
	/** Average frames per second, when the file lists them. */
	fps?: number;
	/** Clockwise turn that players apply, in degrees. */
	turn?: number;
};

export type MediaInfo = {
	/** Name of the container, such as "MP4" or "WAV". Undefined when the first bytes are not a known media type. */
	container?: string;
	hasVideo: boolean;
	/** Undefined when the file has no sound track, or when the container is only recognised by name. */
	sound?: SoundTrack;
	/** The first video track of MP4, MOV, MKV and WebM files. */
	picture?: PictureTrack;
	/** True when the track list was read in full, so a missing `sound` means the file is silent. */
	tracksKnown: boolean;
	/** Length, when the container states it or it follows from the size. */
	seconds?: number;
	/** Present for AAC in MP4, MOV and MKV. */
	aac?: AacTrack;
};

export type AacTrack = {
	config: AacConfig;
	/** Samples per frame at the output rate: 1024, or 2048 with SBR. */
	frameLength: number;
	/** Encoder start-up samples that the MP4 edit list says to skip, at the output rate. */
	delay: number;
	/** Reads the coded frames in order. Only the parts of the file that hold sound are read. */
	readFrames: (signal?: AbortSignal) => Promise<Uint8Array[]>;
};

const MAX_INDEX_BYTES = 256 * 1024 * 1024;
const AAC_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

async function read(blob: Blob, start: number, length: number): Promise<Uint8Array<ArrayBuffer>> {
	return new Uint8Array(await blob.slice(start, start + length).arrayBuffer());
}

const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function tag(bytes: Uint8Array, offset: number, length = 4): string {
	let text = "";
	for (let index = offset; index < offset + length && index < bytes.length; index++) text += String.fromCharCode(bytes[index]);
	return text;
}

// ---------------------------------------------------------------------------------------------------------------------
// AAC: AudioSpecificConfig (ISO/IEC 14496-3) and ADTS framing
// ---------------------------------------------------------------------------------------------------------------------

export type AacConfig = { objectType: number; rateIndex: number; rate: number; outputRate: number; channelConfig: number };

export function parseAacConfig(bytes: Uint8Array): AacConfig | undefined {
	let position = 0;
	const bits = (count: number) => {
		let value = 0;
		for (let index = 0; index < count; index++, position++) {
			value = value * 2 + (((bytes[position >> 3] ?? 0) >> (7 - (position & 7))) & 1);
		}
		return value;
	};
	const objectType = () => {
		const type = bits(5);
		return type === 31 ? 32 + bits(6) : type;
	};
	const rate = () => {
		const index = bits(4);
		return { index, value: index === 15 ? bits(24) : AAC_RATES[index] };
	};
	if (bytes.length < 2) return undefined;
	let type = objectType();
	const base = rate();
	const channelConfig = bits(4);
	let outputRate = base.value;
	if (type === 5 || type === 29) {
		outputRate = rate().value;
		type = objectType();
	}
	if (!base.value) return undefined;
	return { objectType: type, rateIndex: base.index, rate: base.value, outputRate: outputRate || base.value, channelConfig };
}

/** Puts a 7-byte ADTS header in front of every AAC frame, so a decoder can read the stream without a container. */
export function wrapAdts(frames: Uint8Array[], config: AacConfig): Uint8Array<ArrayBuffer> {
	const output = new Uint8Array(frames.reduce((sum, frame) => sum + frame.length + 7, 0));
	let offset = 0;
	for (const frame of frames) {
		const size = frame.length + 7;
		output[offset] = 0xff;
		output[offset + 1] = 0xf1;
		output[offset + 2] = ((config.objectType - 1) << 6) | (config.rateIndex << 2) | (config.channelConfig >> 2);
		output[offset + 3] = ((config.channelConfig & 3) << 6) | (size >> 11);
		output[offset + 4] = (size >> 3) & 0xff;
		output[offset + 5] = ((size & 7) << 5) | 0x1f;
		output[offset + 6] = 0xfc;
		output.set(frame, offset + 7);
		offset += size;
	}
	return output;
}

/** Some encoders use SBR without saying so in the AAC header; the container then lists twice the rate. */
function aacTrack(config: AacConfig, listedRate: number | undefined, delay: number, readFrames: AacTrack["readFrames"]): AacTrack {
	const outputRate = config.outputRate === config.rate && listedRate === config.rate * 2 ? listedRate : config.outputRate;
	return { config: { ...config, outputRate }, frameLength: (1024 * outputRate) / config.rate, delay, readFrames };
}

const adtsCanCarry = (config?: AacConfig): config is AacConfig =>
	Boolean(config && config.objectType >= 1 && config.objectType <= 4 && config.rateIndex < 13 && config.channelConfig >= 1 && config.channelConfig <= 7);

// ---------------------------------------------------------------------------------------------------------------------
// MP4, MOV, M4A
// ---------------------------------------------------------------------------------------------------------------------

const MP4_CODECS: Record<string, string> = {
	alac: "Apple Lossless (ALAC)",
	"ac-3": "Dolby Digital (AC-3)",
	"ec-3": "Dolby Digital Plus (E-AC-3)",
	"ac-4": "Dolby AC-4",
	Opus: "Opus",
	fLaC: "FLAC",
	samr: "AMR",
	sawb: "AMR-WB",
	".mp3": "MP3",
	dtsc: "DTS",
	dtse: "DTS",
	dtsh: "DTS-HD",
	dtsl: "DTS-HD",
	"apac": "Apple Positional Audio (APAC)",
	sowt: "PCM",
	twos: "PCM",
	in24: "PCM",
	in32: "PCM",
	fl32: "PCM",
	lpcm: "PCM",
	ipcm: "PCM",
	ulaw: "u-law",
	alaw: "A-law",
	enca: "encrypted audio (DRM)",
};

type Box = { type: string; start: number; end: number };

function boxes(bytes: Uint8Array, start: number, end: number): Box[] {
	const view = viewOf(bytes);
	const list: Box[] = [];
	for (let offset = start; offset + 8 <= end; ) {
		let size = view.getUint32(offset);
		let header = 8;
		if (size === 1 && offset + 16 <= end) {
			size = Number(view.getBigUint64(offset + 8));
			header = 16;
		} else if (size === 0) size = end - offset;
		if (size < header || offset + size > end) break;
		list.push({ type: tag(bytes, offset + 4), start: offset + header, end: offset + size });
		offset += size;
	}
	return list;
}

function descriptor(bytes: Uint8Array, start: number, end: number, wanted: number): { start: number; end: number } | undefined {
	for (let offset = start; offset + 2 <= end; ) {
		const type = bytes[offset++];
		let size = 0;
		for (let count = 0; count < 4 && offset < end; count++) {
			const value = bytes[offset++];
			size = (size << 7) | (value & 127);
			if (!(value & 128)) break;
		}
		if (type === wanted) return { start: offset, end: Math.min(end, offset + size) };
		offset += size;
	}
	return undefined;
}

function mp4SoundEntry(bytes: Uint8Array, entry: Box): { sound: SoundTrack; config?: AacConfig } {
	const view = viewOf(bytes);
	const version = view.getUint16(entry.start + 8);
	let channels = view.getUint16(entry.start + 16);
	let rate = view.getUint32(entry.start + 24) / 65536;
	let children = entry.start + 28;
	if (version === 1) children += 16;
	if (version === 2) {
		rate = view.getFloat64(entry.start + 32);
		channels = view.getUint32(entry.start + 40);
		children += 36;
	}
	let codec = MP4_CODECS[entry.type] ?? entry.type.trim();
	let config: AacConfig | undefined;
	const inside = boxes(bytes, Math.min(children, entry.end), entry.end);
	const wave = inside.find((box) => box.type === "wave");
	const esds = [...inside, ...(wave ? boxes(bytes, wave.start, wave.end) : [])].find((box) => box.type === "esds");
	if (entry.type === "mp4a") {
		codec = "AAC";
		const stream = esds && descriptor(bytes, esds.start + 4, esds.end, 3);
		if (stream) {
			const flags = bytes[stream.start + 2];
			const skip = 3 + (flags & 128 ? 2 : 0) + (flags & 64 ? 1 + bytes[stream.start + 3] : 0) + (flags & 32 ? 2 : 0);
			const decoder = descriptor(bytes, stream.start + skip, stream.end, 4);
			if (decoder) {
				const object = bytes[decoder.start];
				if (object === 0x6b || object === 0x69) codec = "MP3";
				else if (object === 0xa5) codec = MP4_CODECS["ac-3"];
				else if (object === 0xa6) codec = MP4_CODECS["ec-3"];
				else if (object === 0xa9) codec = "DTS";
				else {
					const specific = descriptor(bytes, decoder.start + 13, decoder.end, 5);
					if (specific) config = parseAacConfig(bytes.subarray(specific.start, specific.end));
					if (config) {
						if (rate !== config.rate * 2) rate = config.outputRate;
						if (config.channelConfig >= 1 && config.channelConfig <= 7) channels = config.channelConfig === 7 ? 8 : config.channelConfig;
					}
				}
			}
		}
	}
	return { sound: { codec, rate: rate || undefined, channels: channels || undefined }, config };
}

const MP4_PICTURES: Record<string, string> = {
	avc1: "H.264 (AVC)", avc3: "H.264 (AVC)", hvc1: "H.265 (HEVC)", hev1: "H.265 (HEVC)", dvh1: "H.265 (Dolby Vision)", dvhe: "H.265 (Dolby Vision)",
	av01: "AV1", vp08: "VP8", vp09: "VP9", mp4v: "MPEG-4 Part 2", jpeg: "Motion JPEG", mjpa: "Motion JPEG", s263: "H.263",
	apch: "ProRes 422 HQ", apcn: "ProRes 422", apcs: "ProRes 422 LT", apco: "ProRes 422 Proxy", ap4h: "ProRes 4444", encv: "encrypted video (DRM)",
};

function mp4Picture(bytes: Uint8Array, track: Box, entry: Box, table: Box[], timescale: number): PictureTrack {
	const view = viewOf(bytes);
	const picture: PictureTrack = { codec: MP4_PICTURES[entry.type] ?? entry.type.trim(), width: view.getUint16(entry.start + 24), height: view.getUint16(entry.start + 26) };
	const times = table.find((box) => box.type === "stts");
	if (times && timescale) {
		let frames = 0, units = 0;
		const count = view.getUint32(times.start + 4);
		for (let index = 0, offset = times.start + 8; index < count && offset + 8 <= times.end; index++, offset += 8) {
			frames += view.getUint32(offset);
			units += view.getUint32(offset) * view.getUint32(offset + 4);
		}
		if (units && frames > 1) picture.fps = (frames * timescale) / units;
	}
	const header = boxes(bytes, track.start, track.end).find((box) => box.type === "tkhd");
	if (header) {
		const matrix = header.start + (bytes[header.start] === 1 ? 52 : 40);
		const turn = Math.round((Math.atan2(view.getInt32(matrix + 4), view.getInt32(matrix)) * 180) / Math.PI);
		if (turn) picture.turn = (turn + 360) % 360;
	}
	return picture;
}

/** Where the edit list starts playback, in track time units. AAC files use it to skip the encoder start-up samples. */
function editStart(bytes: Uint8Array, track: Box): number {
	const edits = boxes(bytes, track.start, track.end).find((box) => box.type === "edts");
	const list = edits && boxes(bytes, edits.start, edits.end).find((box) => box.type === "elst");
	if (!list) return 0;
	const view = viewOf(bytes);
	const long = bytes[list.start] === 1;
	const count = view.getUint32(list.start + 4);
	for (let index = 0, offset = list.start + 8; index < count && offset + (long ? 20 : 12) <= list.end; index++, offset += long ? 20 : 12) {
		const start = long ? Number(view.getBigInt64(offset + 8)) : view.getInt32(offset + 4);
		// -1 marks an empty edit, which only delays the track.
		if (start >= 0) return start;
	}
	return 0;
}

/** Byte ranges of every sample of a track, read from the stsz, stsc and stco/co64 tables. */
function mp4Samples(bytes: Uint8Array, table: Box[]): { offset: number; size: number }[] {
	const view = viewOf(bytes);
	const find = (type: string) => table.find((box) => box.type === type)?.start;
	const sizes = find("stsz"), runs = find("stsc"), short = find("stco"), long = find("co64");
	const chunks = short ?? long;
	if (sizes === undefined || runs === undefined || chunks === undefined) return [];
	const fixed = view.getUint32(sizes + 4), total = view.getUint32(sizes + 8);
	const chunkCount = view.getUint32(chunks + 4), runCount = view.getUint32(runs + 4);
	const samples: { offset: number; size: number }[] = [];
	let run = 0;
	for (let chunk = 0; chunk < chunkCount && samples.length < total; chunk++) {
		while (run + 1 < runCount && view.getUint32(runs + 8 + (run + 1) * 12) <= chunk + 1) run++;
		let offset = long !== undefined && short === undefined ? Number(view.getBigUint64(chunks + 8 + chunk * 8)) : view.getUint32(chunks + 8 + chunk * 4);
		const perChunk = view.getUint32(runs + 8 + run * 12 + 4);
		for (let index = 0; index < perChunk && samples.length < total; index++) {
			const size = fixed || view.getUint32(sizes + 12 + samples.length * 4);
			samples.push({ offset, size });
			offset += size;
		}
	}
	return samples;
}

async function readSamples(blob: Blob, samples: { offset: number; size: number }[], signal?: AbortSignal): Promise<Uint8Array[]> {
	const frames: Uint8Array[] = [];
	for (let index = 0; index < samples.length; ) {
		signal?.throwIfAborted();
		// Read neighbouring samples in one go, but never more than 8 MB or across a gap larger than 64 KB of picture data.
		let last = index;
		while (
			last + 1 < samples.length &&
			samples[last + 1].offset >= samples[last].offset &&
			samples[last + 1].offset - (samples[last].offset + samples[last].size) < 65536 &&
			samples[last + 1].offset + samples[last + 1].size - samples[index].offset < 8 * 1024 * 1024
		) last++;
		const base = samples[index].offset;
		const block = await read(blob, base, samples[last].offset + samples[last].size - base);
		for (; index <= last; index++) {
			const from = samples[index].offset - base;
			if (from + samples[index].size <= block.length) frames.push(block.slice(from, from + samples[index].size));
		}
	}
	return frames;
}

async function readMp4(blob: Blob): Promise<MediaInfo> {
	const info: MediaInfo = { container: "MP4", hasVideo: false, tracksKnown: false };
	for (let position = 0; position + 8 <= blob.size; ) {
		const head = await read(blob, position, 16);
		const view = viewOf(head);
		let size = view.getUint32(0);
		let header = 8;
		if (size === 1 && head.length >= 16) {
			size = Number(view.getBigUint64(8));
			header = 16;
		} else if (size === 0) size = blob.size - position;
		const type = tag(head, 4);
		if (type === "ftyp") {
			const brand = tag(await read(blob, position + header, 4), 0);
			if (brand === "qt  ") info.container = "MOV";
			else if (brand.startsWith("M4A")) info.container = "M4A";
			else if (brand.startsWith("3g")) info.container = "3GP";
		}
		if (size < header) break;
		if (type === "moov") {
			if (size > MAX_INDEX_BYTES) break;
			const bytes = await read(blob, position + header, size - header);
			const movie = boxes(bytes, 0, bytes.length);
			info.tracksKnown = true;
			for (const track of movie.filter((box) => box.type === "trak")) {
				const media = boxes(bytes, track.start, track.end).find((box) => box.type === "mdia");
				if (!media) continue;
				const parts = boxes(bytes, media.start, media.end);
				const handler = parts.find((box) => box.type === "hdlr");
				const kind = handler ? tag(bytes, handler.start + 8) : "";
				if (kind === "vide") info.hasVideo = true;
				if (kind === "vide" ? info.picture : kind !== "soun" || info.sound) continue;
				const minf = parts.find((box) => box.type === "minf");
				const stbl = minf && boxes(bytes, minf.start, minf.end).find((box) => box.type === "stbl");
				if (!stbl) continue;
				const table = boxes(bytes, stbl.start, stbl.end);
				const stsd = table.find((box) => box.type === "stsd");
				const entry = stsd && boxes(bytes, stsd.start + 8, stsd.end)[0];
				if (!entry) continue;
				const mdhd = parts.find((box) => box.type === "mdhd");
				const long = mdhd && bytes[mdhd.start] === 1;
				const view = viewOf(bytes);
				const timescale = mdhd ? view.getUint32(mdhd.start + (long ? 20 : 12)) : 0;
				if (kind === "vide") {
					info.picture = mp4Picture(bytes, track, entry, table, timescale);
					continue;
				}
				const { sound, config } = mp4SoundEntry(bytes, entry);
				info.sound = sound;
				const length = mdhd ? (long ? Number(view.getBigUint64(mdhd.start + 24)) : view.getUint32(mdhd.start + 16)) : 0;
				if (timescale && length && length !== 0xffffffff) info.seconds = length / timescale;
				if (sound.codec === "AAC" && adtsCanCarry(config)) {
					const samples = mp4Samples(bytes, table);
					const skipped = timescale ? editStart(bytes, track) / timescale : 0;
					if (samples.length) {
						const aac = aacTrack(config, sound.rate, 0, (signal) => readSamples(blob, samples, signal));
						info.aac = { ...aac, delay: Math.round(skipped * aac.config.outputRate) };
					}
				}
			}
			return info;
		}
		position += size;
	}
	return info;
}

// ---------------------------------------------------------------------------------------------------------------------
// Matroska and WebM
// ---------------------------------------------------------------------------------------------------------------------

const MATROSKA_CODECS: [string, string][] = [
	["A_AAC", "AAC"],
	["A_OPUS", "Opus"],
	["A_VORBIS", "Vorbis"],
	["A_FLAC", "FLAC"],
	["A_MPEG/L3", "MP3"],
	["A_MPEG/L2", "MP2"],
	["A_AC3", "Dolby Digital (AC-3)"],
	["A_EAC3", "Dolby Digital Plus (E-AC-3)"],
	["A_TRUEHD", "Dolby TrueHD"],
	["A_DTS", "DTS"],
	["A_PCM", "PCM"],
	["A_ALAC", "Apple Lossless (ALAC)"],
];

function vint(bytes: Uint8Array, offset: number, keepMarker: boolean): { value: number; length: number; unknown: boolean } | undefined {
	const first = bytes[offset];
	if (!first) return undefined;
	let length = 1;
	while (!(first & (0x80 >> (length - 1)))) length++;
	if (offset + length > bytes.length) return undefined;
	let value = keepMarker ? first : first & (0xff >> length);
	let unknown = (first & (0xff >> length)) === 0xff >> length;
	for (let index = 1; index < length; index++) {
		value = value * 256 + bytes[offset + index];
		if (bytes[offset + index] !== 0xff) unknown = false;
	}
	return { value, length, unknown };
}

const MATROSKA_PICTURES: [string, string][] = [
	["V_MPEG4/ISO/AVC", "H.264 (AVC)"], ["V_MPEGH/ISO/HEVC", "H.265 (HEVC)"], ["V_VP8", "VP8"], ["V_VP9", "VP9"], ["V_AV1", "AV1"],
	["V_MPEG4/ISO", "MPEG-4 Part 2"], ["V_MPEG2", "MPEG-2"], ["V_THEORA", "Theora"], ["V_PRORES", "ProRes"], ["V_MJPEG", "Motion JPEG"],
];

type Element = { id: number; start: number; end: number };

function elements(bytes: Uint8Array, start: number, end: number): Element[] {
	const list: Element[] = [];
	for (let offset = start; offset < end; ) {
		const id = vint(bytes, offset, true);
		const size = id && vint(bytes, offset + id.length, false);
		if (!id || !size) break;
		const from = offset + id.length + size.length;
		const to = size.unknown ? end : Math.min(end, from + size.value);
		list.push({ id: id.value, start: from, end: to });
		offset = to;
	}
	return list;
}

const uint = (bytes: Uint8Array, element: Element) => bytes.subarray(element.start, element.end).reduce((sum, value) => sum * 256 + value, 0);
const float = (bytes: Uint8Array, element: Element) => {
	const view = viewOf(bytes);
	return element.end - element.start === 8 ? view.getFloat64(element.start) : element.end - element.start === 4 ? view.getFloat32(element.start) : 0;
};

/** Splits a (Simple)Block payload into frames, for all four Matroska lacing modes. */
export function matroskaFrames(block: Uint8Array): { track: number; frames: Uint8Array[] } | undefined {
	const track = vint(block, 0, false);
	if (!track || block.length < track.length + 4) return undefined;
	const lacing = (block[track.length + 2] >> 1) & 3;
	let offset = track.length + 3;
	if (!lacing) return { track: track.value, frames: [block.subarray(offset)] };
	const count = block[offset++] + 1;
	const sizes: number[] = [];
	if (lacing === 1) {
		for (let index = 0; index < count - 1; index++) {
			let size = 0;
			while (block[offset] === 255) { size += 255; offset++; }
			sizes.push(size + (block[offset++] ?? 0));
		}
	} else if (lacing === 3) {
		for (let index = 0; index < count - 1; index++) {
			const next = vint(block, offset, false);
			if (!next) return undefined;
			offset += next.length;
			sizes.push(index === 0 ? next.value : sizes[index - 1] + next.value - (2 ** (7 * next.length - 1) - 1));
		}
	}
	const rest = block.length - offset;
	if (lacing === 2) for (let index = 0; index < count - 1; index++) sizes.push(rest / count);
	sizes.push(rest - sizes.reduce((sum, size) => sum + size, 0));
	const frames = sizes.map((size) => {
		const frame = block.subarray(offset, offset + size);
		offset += size;
		return frame;
	});
	return { track: track.value, frames };
}

async function matroskaAac(blob: Blob, position: number, end: number, track: number, signal?: AbortSignal): Promise<Uint8Array[]> {
	const frames: Uint8Array[] = [];
	const windowSize = 4 * 1024 * 1024;
	let window = new Uint8Array(0);
	let base = 0;
	const bytesAt = async (offset: number, length: number) => {
		if (offset < base || offset + length > base + window.length) {
			window = await read(blob, offset, Math.max(length, windowSize));
			base = offset;
		}
		return window.subarray(offset - base, offset - base + length);
	};
	const take = (block: Uint8Array) => {
		const parsed = matroskaFrames(block);
		if (parsed?.track === track) for (const frame of parsed.frames) if (frame.length) frames.push(frame.slice());
	};
	while (position < end) {
		signal?.throwIfAborted();
		const head = await bytesAt(position, Math.min(12, end - position));
		const id = vint(head, 0, true);
		const size = id && vint(head, id.length, false);
		if (!id || !size) break;
		const start = position + id.length + size.length;
		if (id.value === 0x1f43b675) { position = start; continue; }
		if (size.unknown) break;
		if (id.value === 0xa3) {
			const peek = vint(await bytesAt(start, Math.min(8, size.value)), 0, false);
			if (peek?.value === track) take(await bytesAt(start, size.value));
		} else if (id.value === 0xa0) {
			const group = await bytesAt(start, size.value);
			for (const child of elements(group, 0, group.length)) if (child.id === 0xa1) take(group.subarray(child.start, child.end));
		}
		position = start + size.value;
	}
	return frames;
}

async function readMatroska(blob: Blob): Promise<MediaInfo> {
	const info: MediaInfo = { container: "MKV", hasVideo: false, tracksKnown: false };
	const start = await read(blob, 0, Math.min(blob.size, 1024 * 1024));
	const outer = elements(start, 0, start.length);
	const header = outer.find((element) => element.id === 0x1a45dfa3);
	const kind = header && elements(start, header.start, header.end).find((element) => element.id === 0x4282);
	if (kind && tag(start, kind.start, kind.end - kind.start).startsWith("webm")) info.container = "WebM";
	const segment = outer.find((element) => element.id === 0x18538067);
	if (!segment) return info;
	for (let position = segment.start; position < blob.size; ) {
		const head = await read(blob, position, 12);
		const id = vint(head, 0, true);
		const size = id && vint(head, id.length, false);
		if (!id || !size) break;
		const from = position + id.length + size.length;
		if (id.value === 0x1f43b675) break;
		if (id.value === 0x1549a966 && size.value < 65536) {
			const bytes = await read(blob, from, size.value);
			const parts = elements(bytes, 0, bytes.length);
			const scale = parts.find((element) => element.id === 0x2ad7b1), duration = parts.find((element) => element.id === 0x4489);
			if (duration) info.seconds = (float(bytes, duration) * (scale ? uint(bytes, scale) : 1e6)) / 1e9 || undefined;
		}
		if (id.value === 0x1654ae6b && size.value < 16 * 1024 * 1024) {
			const bytes = await read(blob, from, size.value);
			info.tracksKnown = true;
			for (const entry of elements(bytes, 0, bytes.length).filter((element) => element.id === 0xae)) {
				const parts = elements(bytes, entry.start, entry.end);
				const get = (id: number) => parts.find((element) => element.id === id);
				const type = get(0x83);
				if (type && uint(bytes, type) === 1) {
					info.hasVideo = true;
					const id = get(0x86), video = get(0xe0), step = get(0x23e383);
					const name = id ? tag(bytes, id.start, id.end - id.start) : "";
					const settings = video ? elements(bytes, video.start, video.end) : [];
					const side = (key: number) => settings.filter((element) => element.id === key).map((element) => uint(bytes, element))[0];
					info.picture ??= {
						codec: MATROSKA_PICTURES.find(([prefix]) => name.startsWith(prefix))?.[1] ?? (name || "unknown"),
						width: side(0xb0), height: side(0xba), fps: step && uint(bytes, step) ? 1e9 / uint(bytes, step) : undefined,
					};
				}
				if (!type || uint(bytes, type) !== 2 || info.sound) continue;
				const codecId = get(0x86);
				const name = codecId ? tag(bytes, codecId.start, codecId.end - codecId.start) : "";
				const audio = get(0xe1);
				const settings = audio ? elements(bytes, audio.start, audio.end) : [];
				const base = settings.find((element) => element.id === 0xb5), output = settings.find((element) => element.id === 0x78b5);
				const channels = settings.find((element) => element.id === 0x9f);
				const codec = MATROSKA_CODECS.find(([prefix]) => name.startsWith(prefix))?.[1] ?? (name || "unknown");
				const rate = output ?? base;
				info.sound = { codec, rate: rate ? float(bytes, rate) || undefined : undefined, channels: channels ? uint(bytes, channels) : 1 };
				const number = get(0xd7), extra = get(0x63a2);
				const config = codec === "AAC" && extra ? parseAacConfig(bytes.subarray(extra.start, extra.end)) : undefined;
				if (number && adtsCanCarry(config)) {
					const track = uint(bytes, number);
					info.aac = aacTrack(config, info.sound.rate, 0, (signal) => matroskaAac(blob, from + size.value, blob.size, track, signal));
				}
			}
			return info;
		}
		if (size.unknown) break;
		position = from + size.value;
	}
	return info;
}

// ---------------------------------------------------------------------------------------------------------------------
// Files that hold only sound
// ---------------------------------------------------------------------------------------------------------------------

const MP3_RATES = [[11025, 12000, 8000], undefined, [22050, 24000, 16000], [44100, 48000, 32000]];

async function readMp3(blob: Blob, start: number): Promise<MediaInfo | undefined> {
	const bytes = await read(blob, start, 65536);
	const frame = (offset: number) => {
		if (bytes[offset] !== 0xff || (bytes[offset + 1] & 0xe0) !== 0xe0) return undefined;
		const version = (bytes[offset + 1] >> 3) & 3, layer = (bytes[offset + 1] >> 1) & 3;
		const bitrate = bytes[offset + 2] >> 4, rate = MP3_RATES[version]?.[(bytes[offset + 2] >> 2) & 3];
		if (!rate || !layer || bitrate === 0 || bitrate === 15) return undefined;
		const low = version !== 3;
		const table = layer === 1
			? low ? [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] : [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
			: undefined;
		const size = table ? Math.floor(((low ? 72 : 144) * table[bitrate] * 1000) / rate) + ((bytes[offset + 2] >> 1) & 1) : 0;
		return { rate, size, channels: bytes[offset + 3] >> 6 === 3 ? 1 : 2, layer, samples: low ? 576 : 1152, side: low ? (bytes[offset + 3] >> 6 === 3 ? 9 : 17) : bytes[offset + 3] >> 6 === 3 ? 17 : 32 };
	};
	for (let offset = 0; offset + 4 < bytes.length; offset++) {
		const first = frame(offset);
		if (!first) continue;
		// One sync word can be chance. Ask for a second frame where the first one ends, unless the file stops there.
		if (first.size && offset + first.size + 4 < bytes.length && !frame(offset + first.size)) continue;
		// Variable-bitrate files list their frame count in a Xing header. For the rest, size and bitrate give the length.
		const xing = offset + 4 + first.side;
		const counted = ["Xing", "Info"].includes(tag(bytes, xing)) && bytes[xing + 7] & 1 ? viewOf(bytes).getUint32(xing + 8) : 0;
		const frames = counted || (first.size ? (blob.size - start - offset) / first.size : 0);
		return { container: first.layer === 1 ? "MP3" : "MPEG audio", hasVideo: false, tracksKnown: true, seconds: (frames * first.samples) / first.rate || undefined, sound: { codec: first.layer === 1 ? "MP3" : "MPEG audio", rate: first.rate, channels: first.channels } };
	}
	return undefined;
}

function readWav(bytes: Uint8Array, total: number): MediaInfo {
	const view = viewOf(bytes);
	const info: MediaInfo = { container: "WAV", hasVideo: false, tracksKnown: false };
	for (let offset = 12; offset + 24 <= bytes.length; ) {
		const size = view.getUint32(offset + 4, true);
		if (tag(bytes, offset) === "fmt ") {
			const format = view.getUint16(offset + 8, true);
			const codec = { 1: "PCM", 3: "PCM", 6: "A-law", 7: "u-law", 2: "MS ADPCM", 17: "IMA ADPCM", 85: "MP3", 65534: "PCM" }[format] ?? `WAV format ${format}`;
			info.sound = { codec, channels: view.getUint16(offset + 10, true), rate: view.getUint32(offset + 12, true) };
			info.seconds = total / view.getUint32(offset + 16, true) || undefined;
			info.tracksKnown = true;
			break;
		}
		offset += 8 + size + (size % 2);
	}
	return info;
}

/** The last Ogg page carries the sample count of the whole stream. */
async function oggSeconds(blob: Blob, rate: number): Promise<number | undefined> {
	const bytes = await read(blob, Math.max(0, blob.size - 65536), 65536);
	for (let offset = bytes.length - 27; offset >= 0; offset--) {
		if (bytes[offset] === 0x4f && tag(bytes, offset) === "OggS") return rate ? Number(viewOf(bytes).getBigInt64(offset + 6, true)) / rate || undefined : undefined;
	}
	return undefined;
}

/** Looks at the first bytes of a file, never at its name, and reports what sound it holds. */
export async function inspectMedia(blob: Blob): Promise<MediaInfo> {
	const bytes = await read(blob, 0, 4096);
	const only = (container: string, codec: string, rate?: number, channels?: number): MediaInfo => ({
		container, hasVideo: false, tracksKnown: true, sound: { codec, rate, channels },
	});
	const start = tag(bytes, 0);
	if (start === "RIFF" || start === "RF64") {
		if (tag(bytes, 8) === "WAVE") return readWav(bytes, blob.size);
		if (tag(bytes, 8, 3) === "AVI") return { container: "AVI", hasVideo: true, tracksKnown: false };
	}
	if (start === "fLaC" && bytes.length >= 26) {
		const rate = (bytes[18] << 12) | (bytes[19] << 4) | (bytes[20] >> 4);
		const samples = (bytes[21] & 15) * 2 ** 32 + viewOf(bytes).getUint32(22);
		return { ...only("FLAC", "FLAC", rate, ((bytes[20] >> 1) & 7) + 1), seconds: samples && rate ? samples / rate : undefined };
	}
	if (start === "OggS") {
		const page = 27 + bytes[26];
		if (tag(bytes, page, 8) === "OpusHead") return { ...only("Ogg", "Opus", 48000, bytes[page + 9]), seconds: await oggSeconds(blob, 48000) };
		if (tag(bytes, page + 1, 6) === "vorbis") {
			const rate = viewOf(bytes).getUint32(page + 12, true);
			return { ...only("Ogg", "Vorbis", rate, bytes[page + 11]), seconds: await oggSeconds(blob, rate) };
		}
		if (tag(bytes, page + 1, 4) === "FLAC") return only("Ogg", "FLAC");
		return { container: "Ogg", hasVideo: false, tracksKnown: false };
	}
	if (start === "\x1aE\xdf\xa3") return readMatroska(blob);
	if (["ftyp", "moov", "mdat", "wide", "free", "skip"].includes(tag(bytes, 4))) return readMp4(blob);
	if (start === "FORM" && tag(bytes, 8, 3) === "AIF") return only("AIFF", "PCM");
	if (start === "caff") return { container: "CAF", hasVideo: false, tracksKnown: false };
	if (tag(bytes, 0, 5) === "#!AMR") return only("AMR", "AMR", bytes[5] === 45 ? 16000 : 8000, 1);
	if (start === "0&\xb2u") return { container: "WMA or WMV", hasVideo: false, tracksKnown: false };
	if (start === "FLV\x01") return { container: "FLV", hasVideo: true, tracksKnown: false };
	if (start === "\x00\x00\x01\xba" || (bytes[0] === 0x47 && bytes[188] === 0x47)) return { container: "MPEG video", hasVideo: true, tracksKnown: false };
	let from = 0;
	if (tag(bytes, 0, 3) === "ID3") from = 10 + ((bytes[6] & 127) << 21) + ((bytes[7] & 127) << 14) + ((bytes[8] & 127) << 7) + (bytes[9] & 127);
	const next = from ? await read(blob, from, 4) : bytes;
	if (next[0] === 0xff && (next[1] & 0xf6) === 0xf0) return only("AAC", "AAC", AAC_RATES[(next[2] >> 2) & 15], ((next[2] & 1) << 2) | (next[3] >> 6));
	return (await readMp3(blob, from)) ?? { hasVideo: false, tracksKnown: false };
}

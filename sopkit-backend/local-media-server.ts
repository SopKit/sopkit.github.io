#!/usr/bin/env bun
/**
 * SopKit Media & Network Backend API
 *
 * Production Bun HTTP server powering:
 * - Rate-limited yt-dlp + ffmpeg media extraction, format listing, muxing, clipping, subtitles, thumbnails
 * - SSRF-guarded server-side TLS/SSL inspection, HTTP headers & redirect tracer, RDAP/DNS lookup, and SEO metadata inspector
 */

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import dns from "node:dns/promises";
import fs from "node:fs";
import fsp from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import tls from "node:tls";

const PORT = Number(process.env.PORT || 3940);
const HOST = process.env.HOST || "127.0.0.1";
const YTDLP_BIN = process.env.YTDLP_BIN || "/home/kunalkashyap8024/.local/bin/yt-dlp";
const FFMPEG_BIN = process.env.FFMPEG_BIN || "/home/kunalkashyap8024/.local/bin/ffmpeg";
const NODE_BIN = process.env.NODE_BIN || "/home/kunalkashyap8024/.local/bin/node";
const TMP_ROOT = process.env.SOPKIT_TMP_DIR || "/tmp/sopkit-ytdlp";

const ALLOWED_ORIGINS = new Set([
	"https://sopkit.space",
	"https://www.sopkit.space",
	"https://sopkit.github.io",
	"https://sopkit.campusloop.space",
	"http://localhost:3939",
	"http://127.0.0.1:3939",
	"http://localhost:3000",
]);

const MAX_INFO_CONCURRENCY = 6;
const MAX_DOWNLOAD_CONCURRENCY = 3;
const MAX_VIDEO_DURATION_SECONDS = 4 * 60 * 60; // 4 hours max
const MAX_DOWNLOAD_BYTES = "1500M";

let activeInfoJobs = 0;
let activeDownloadJobs = 0;

interface RateRule {
	name: string;
	maxRequests: number;
	windowSeconds: number;
}

const RATE_RULES: Record<string, RateRule> = {
	info: { name: "media-info", maxRequests: 25, windowSeconds: 60 },
	download: { name: "media-download", maxRequests: 8, windowSeconds: 300 },
	asset: { name: "media-asset", maxRequests: 30, windowSeconds: 60 },
	net: { name: "net-tools", maxRequests: 30, windowSeconds: 60 },
};

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientIp: string, rule: RateRule) {
	const now = Date.now();
	const key = `${rule.name}:${clientIp}`;
	const current = rateBuckets.get(key);
	if (!current || current.resetAt <= now) {
		const resetAt = now + rule.windowSeconds * 1000;
		rateBuckets.set(key, { count: 1, resetAt });
		return {
			allowed: true,
			limit: rule.maxRequests,
			remaining: rule.maxRequests - 1,
			resetEpoch: Math.ceil(resetAt / 1000),
			retryAfter: 0,
		};
	}
	if (current.count < rule.maxRequests) {
		current.count += 1;
		return {
			allowed: true,
			limit: rule.maxRequests,
			remaining: Math.max(0, rule.maxRequests - current.count),
			resetEpoch: Math.ceil(current.resetAt / 1000),
			retryAfter: 0,
		};
	}
	return {
		allowed: false,
		limit: rule.maxRequests,
		remaining: 0,
		resetEpoch: Math.ceil(current.resetAt / 1000),
		retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
	};
}

// Periodically sweep stale rate buckets and orphan temp directories
setInterval(async () => {
	const now = Date.now();
	for (const [key, entry] of rateBuckets.entries()) {
		if (entry.resetAt <= now) rateBuckets.delete(key);
	}
	try {
		if (fs.existsSync(TMP_ROOT)) {
			const dirs = await fsp.readdir(TMP_ROOT, { withFileTypes: true });
			for (const entry of dirs) {
				if (!entry.isDirectory()) continue;
				const full = path.join(TMP_ROOT, entry.name);
				const stat = await fsp.stat(full).catch(() => null);
				if (stat && now - stat.mtimeMs > 15 * 60 * 1000) {
					await fsp.rm(full, { recursive: true, force: true }).catch(() => {});
				}
			}
		}
	} catch {
		// ignore cleanup errors
	}
}, 5 * 60 * 1000);

function buildCorsHeaders(req: Request): Record<string, string> {
	const origin = req.headers.get("origin") || "";
	const headers: Record<string, string> = {
		"X-Content-Type-Options": "nosniff",
		"X-Frame-Options": "DENY",
		"Referrer-Policy": "no-referrer",
		Vary: "Origin",
	};
	if (origin && (ALLOWED_ORIGINS.has(origin) || /^https:\/\/[a-z0-9-]+\.campusloop\.space$/i.test(origin))) {
		headers["Access-Control-Allow-Origin"] = origin;
		headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
		headers["Access-Control-Allow-Headers"] = "Content-Type, Accept";
		headers["Access-Control-Expose-Headers"] =
			"Content-Disposition, Content-Length, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset";
		headers["Access-Control-Max-Age"] = "86400";
	}
	return headers;
}

function getClientIp(req: Request, server: ReturnType<typeof Bun.serve>): string {
	const cfIp = req.headers.get("cf-connecting-ip")?.trim();
	if (cfIp) return cfIp;
	const xff = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
	if (xff) return xff;
	return server.requestIP(req)?.address || "127.0.0.1";
}

function jsonResponse(
	req: Request,
	body: unknown,
	status = 200,
	extraHeaders: Record<string, string> = {},
): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "no-store",
			...buildCorsHeaders(req),
			...extraHeaders,
		},
	});
}

function rateLimitHeaders(rate: ReturnType<typeof checkRateLimit>): Record<string, string> {
	const headers: Record<string, string> = {
		"X-RateLimit-Limit": String(rate.limit),
		"X-RateLimit-Remaining": String(rate.remaining),
		"X-RateLimit-Reset": String(rate.resetEpoch),
	};
	if (!rate.allowed) headers["Retry-After"] = String(rate.retryAfter);
	return headers;
}

function isPrivateIp(ip: string): boolean {
	if (!ip) return true;
	let normalized = ip.trim().toLowerCase();
	if (normalized.startsWith("::ffff:")) {
		normalized = normalized.slice(7);
	}
	if (net.isIPv4(normalized)) {
		const parts = normalized.split(".").map(Number);
		if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
		const [a, b] = parts;
		if (a === 0 || a === 10 || a === 127) return true;
		if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
		if (a === 169 && b === 254) return true; // link-local / metadata
		if (a === 172 && b >= 16 && b <= 31) return true;
		if (a === 192 && b === 168) return true;
		if (a >= 224) return true; // multicast / reserved
		return false;
	}
	if (net.isIPv6(normalized)) {
		if (normalized === "::" || normalized === "::1") return true;
		if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // ULA
		if (normalized.startsWith("fe8") || normalized.startsWith("fe9") || normalized.startsWith("fea") || normalized.startsWith("feb")) {
			return true; // link-local
		}
		if (normalized.startsWith("ff")) return true; // multicast
		return false;
	}
	return true;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
	const cleaned = (rawUrl || "").trim();
	if (!cleaned || cleaned.length > 2048 || /[\s\u0000-\u001f]/.test(cleaned)) {
		throw new Error("Enter a valid public http:// or https:// URL.");
	}
	let parsed: URL;
	try {
		parsed = new URL(cleaned);
	} catch {
		throw new Error("Malformed URL.");
	}
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
		throw new Error("Only http:// and https:// URLs are allowed.");
	}
	if (parsed.username || parsed.password) {
		throw new Error("Credentials in URLs are not permitted.");
	}
	const host = parsed.hostname.toLowerCase();
	if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
		throw new Error("Private or local hostnames are blocked.");
	}
	if (net.isIP(host)) {
		if (isPrivateIp(host)) throw new Error("Private or loopback IP addresses are blocked.");
		return parsed;
	}
	const records = await dns.lookup(host, { all: true }).catch(() => []);
	if (!records.length) {
		throw new Error(`Could not resolve DNS for ${host}.`);
	}
	for (const rec of records) {
		if (isPrivateIp(rec.address)) {
			throw new Error("Resolved destination points to a blocked private network.");
		}
	}
	return parsed;
}

function assertValidHostname(rawHost: string): string {
	const clean = (rawHost || "")
		.trim()
		.replace(/^https?:\/\//i, "")
		.split("/")[0]
		.split(":")[0]
		.toLowerCase();
	if (!clean || clean.length > 253 || !/^[a-z0-9.-]+$/.test(clean) || clean.startsWith(".") || clean.endsWith(".") || !clean.includes(".")) {
		throw new Error("Enter a valid public domain name (e.g. example.com).");
	}
	if (clean === "localhost" || clean.endsWith(".local") || clean.endsWith(".internal") || net.isIP(clean)) {
		throw new Error("Enter a public domain name rather than a local hostname or IP.");
	}
	return clean;
}

function sanitizeFilename(name: string, fallback = "media"): string {
	const base = (name || fallback)
		.replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, 120);
	return base || fallback;
}

function execBinary(
	bin: string,
	args: string[],
	{ timeoutMs = 60_000, signal, maxBytes = 12 * 1024 * 1024 }: { timeoutMs?: number; signal?: AbortSignal; maxBytes?: number } = {},
): Promise<{ stdout: string; stderr: string }> {
	return new Promise((resolve, reject) => {
		const child = spawn(bin, args, {
			stdio: ["ignore", "pipe", "pipe"],
			env: {
				...process.env,
				PATH: `${path.dirname(YTDLP_BIN)}:${path.dirname(NODE_BIN)}:${process.env.PATH || "/usr/local/bin:/usr/bin:/bin"}`,
			},
		});

		let stdout = "";
		let stderr = "";
		let bytes = 0;
		let settled = false;

		const cleanup = () => {
			if (timer) clearTimeout(timer);
			if (signal && onAbort) signal.removeEventListener("abort", onAbort);
		};

		const killChild = () => {
			try {
				child.kill("SIGTERM");
				setTimeout(() => child.kill("SIGKILL"), 2000);
			} catch {
				// ignore
			}
		};

		const onAbort = () => {
			if (settled) return;
			settled = true;
			killChild();
			cleanup();
			reject(new Error("Request aborted by client."));
		};
		if (signal) {
			if (signal.aborted) {
				onAbort();
				return;
			}
			signal.addEventListener("abort", onAbort, { once: true });
		}

		const timer = setTimeout(() => {
			if (settled) return;
			settled = true;
			killChild();
			cleanup();
			reject(new Error(`Operation timed out after ${Math.round(timeoutMs / 1000)}s.`));
		}, timeoutMs);

		child.stdout.on("data", (chunk: Buffer) => {
			bytes += chunk.byteLength;
			if (bytes > maxBytes) {
				if (!settled) {
					settled = true;
					killChild();
					cleanup();
					reject(new Error("Metadata output exceeded limit."));
				}
				return;
			}
			stdout += chunk.toString("utf8");
		});

		child.stderr.on("data", (chunk: Buffer) => {
			if (stderr.length < 32_768) stderr += chunk.toString("utf8");
		});

		child.on("error", (err) => {
			if (settled) return;
			settled = true;
			cleanup();
			reject(err);
		});

		child.on("close", (code) => {
			if (settled) return;
			settled = true;
			cleanup();
			if (code === 0) {
				resolve({ stdout, stderr });
			} else {
				const cleanErr =
					stderr
						.split(/\r?\n/)
						.map((l) => l.trim())
						.filter((l) => l.startsWith("ERROR:"))
						.slice(-1)[0]
						?.replace(/^ERROR:\s*/, "") ||
					stderr.trim().slice(-400) ||
					`yt-dlp exited with status ${code}`;
				reject(new Error(cleanErr));
			}
		});
	});
}

let cachedVersions: { ytdlp: string; ffmpeg: string } | null = null;
async function getBinaryVersions() {
	if (cachedVersions) return cachedVersions;
	const [ytdlp, ffmpeg] = await Promise.all([
		execBinary(YTDLP_BIN, ["--version"], { timeoutMs: 5000 }).then((r) => r.stdout.trim()).catch(() => "unavailable"),
		execBinary(FFMPEG_BIN, ["-version"], { timeoutMs: 5000 })
			.then((r) => r.stdout.split(/\r?\n/)[0]?.trim() || "available")
			.catch(() => "unavailable"),
	]);
	cachedVersions = { ytdlp, ffmpeg };
	return cachedVersions;
}

const CLIP_TIME_RE = /^(?:\d{1,2}:)?[0-5]?\d:[0-5]\d(?:\.\d{1,3})?$|^\d{1,5}(?:\.\d{1,3})?$/;
const SAFE_ID_RE = /^[A-Za-z0-9.+_-]{1,64}$/;
const SAFE_LANG_RE = /^[A-Za-z0-9._-]{1,24}$/;

function parseSeconds(val?: string | null): string | null {
	if (!val) return null;
	const clean = val.trim();
	if (!clean) return null;
	if (!CLIP_TIME_RE.test(clean)) {
		throw new Error("Invalid timestamp format. Use seconds (e.g. 90) or MM:SS / HH:MM:SS.");
	}
	return clean;
}

function baseYtdlpArgs(): string[] {
	return [
		"--no-call-home",
		"--no-warnings",
		"--no-color",
		"--encoding",
		"utf-8",
		"--js-runtimes",
		`node:${NODE_BIN}`,
		"--ffmpeg-location",
		FFMPEG_BIN,
	];
}

function summarizeFormat(f: Record<string, unknown>) {
	const vcodec = typeof f.vcodec === "string" ? f.vcodec : "none";
	const acodec = typeof f.acodec === "string" ? f.acodec : "none";
	const hasVideo = vcodec !== "none" && vcodec !== "";
	const hasAudio = acodec !== "none" && acodec !== "";
	const height = typeof f.height === "number" ? f.height : null;
	const width = typeof f.width === "number" ? f.width : null;
	const fps = typeof f.fps === "number" ? Math.round(f.fps) : null;
	const filesize = typeof f.filesize === "number" ? f.filesize : typeof f.filesize_approx === "number" ? f.filesize_approx : null;
	return {
		formatId: String(f.format_id || ""),
		ext: String(f.ext || ""),
		resolution: String(f.resolution || (height ? `${width || "?"}x${height}` : hasAudio && !hasVideo ? "audio only" : "unknown")),
		height,
		width,
		fps,
		vcodec: hasVideo ? vcodec : "none",
		acodec: hasAudio ? acodec : "none",
		hasVideo,
		hasAudio,
		filesize,
		abr: typeof f.abr === "number" ? Math.round(f.abr) : null,
		tbr: typeof f.tbr === "number" ? Math.round(f.tbr) : null,
		note: typeof f.format_note === "string" ? f.format_note : "",
		protocol: typeof f.protocol === "string" ? f.protocol : "",
	};
}

function isDirectPlayable(f: ReturnType<typeof summarizeFormat>): boolean {
	if (!f.formatId) return false;
	if (f.ext === "mhtml" || f.note.toLowerCase().includes("storyboard")) return false;
	return f.hasVideo || f.hasAudio;
}

function collectCaptions(map: unknown) {
	if (!map || typeof map !== "object") return [];
	return Object.entries(map as Record<string, Array<{ ext?: string; name?: string }>>)
		.filter(([lang]) => SAFE_LANG_RE.test(lang) && lang !== "live_chat")
		.map(([lang, tracks]) => ({
			lang,
			label: tracks?.[0]?.name || lang,
			formats: Array.from(new Set((tracks || []).map((t) => t.ext).filter(Boolean))),
		}))
		.sort((a, b) => a.lang.localeCompare(b.lang));
}

async function handleMediaInfo(urlParam: string, includePlaylist: boolean, signal: AbortSignal) {
	const parsed = await assertSafePublicUrl(urlParam);
	if (activeInfoJobs >= MAX_INFO_CONCURRENCY) {
		throw Object.assign(new Error("Too many concurrent inspections right now. Retry in a few seconds."), { status: 503 });
	}
	activeInfoJobs++;
	try {
		const isPlaylistUrl =
			includePlaylist ||
			parsed.pathname === "/playlist" ||
			(parsed.hostname.includes("instagram.com") && parsed.pathname.includes("/p/"));

		const args = [
			...baseYtdlpArgs(),
			"--dump-single-json",
			...(isPlaylistUrl ? ["--flat-playlist", "--playlist-end", "50"] : ["--no-playlist"]),
			parsed.toString(),
		];

		const { stdout } = await execBinary(YTDLP_BIN, args, { timeoutMs: 45_000, signal });
		const raw = JSON.parse(stdout) as Record<string, unknown>;

		const rawEntries = Array.isArray(raw.entries) ? (raw.entries as Array<Record<string, unknown>>) : null;
		if (rawEntries && rawEntries.length > 0 && (raw._type === "playlist" || raw._type === "multi_video")) {
			const extractor = String(raw.extractor_key || raw.extractor || "Media");
			return {
				type: extractor.toLowerCase().includes("instagram") ? "carousel" : "playlist",
				id: String(raw.id || ""),
				extractor,
				title: String(raw.title || "Media Collection"),
				uploader: String(raw.uploader || raw.channel || ""),
				channelUrl: String(raw.uploader_url || raw.channel_url || ""),
				webpageUrl: String(raw.webpage_url || parsed.toString()),
				thumbnail:
					(typeof raw.thumbnail === "string" && raw.thumbnail) ||
					(Array.isArray(raw.thumbnails) && raw.thumbnails.length
						? String((raw.thumbnails[raw.thumbnails.length - 1] as { url?: string }).url || "")
						: ""),
				count: Number(raw.playlist_count || rawEntries.length),
				entries: rawEntries.slice(0, 50).map((item, idx) => {
					const formats = Array.isArray(item.formats) ? item.formats.map(summarizeFormat).filter(isDirectPlayable) : [];
					return {
						index: idx + 1,
						id: String(item.id || idx + 1),
						title: String(item.title || `Item ${idx + 1}`),
						url: String(item.webpage_url || item.url || parsed.toString()),
						duration: typeof item.duration === "number" ? Math.round(item.duration) : null,
						durationString: typeof item.duration_string === "string" ? item.duration_string : "",
						thumbnail:
							(typeof item.thumbnail === "string" && item.thumbnail) ||
							(Array.isArray(item.thumbnails) && item.thumbnails.length
								? String((item.thumbnails[item.thumbnails.length - 1] as { url?: string }).url || "")
								: ""),
						uploader: String(item.uploader || ""),
						formats,
					};
				}),
			};
		}

		const duration = typeof raw.duration === "number" ? Math.round(raw.duration) : null;
		const formats = Array.isArray(raw.formats) ? raw.formats.map(summarizeFormat).filter(isDirectPlayable) : [];
		const thumbnails = Array.isArray(raw.thumbnails)
			? (raw.thumbnails as Array<Record<string, unknown>>)
					.filter((t) => typeof t.url === "string")
					.map((t) => ({
						url: String(t.url),
						width: typeof t.width === "number" ? t.width : null,
						height: typeof t.height === "number" ? t.height : null,
						id: typeof t.id === "string" ? t.id : "",
					}))
					.slice(-8)
			: [];

		const chapters = Array.isArray(raw.chapters)
			? (raw.chapters as Array<Record<string, unknown>>).map((c) => ({
					title: String(c.title || ""),
					startTime: Number(c.start_time || 0),
					endTime: Number(c.end_time || 0),
			  }))
			: [];

		return {
			type: "video",
			id: String(raw.id || ""),
			extractor: String(raw.extractor_key || raw.extractor || "Unknown"),
			title: String(raw.title || "Untitled"),
			description: typeof raw.description === "string" ? raw.description.slice(0, 2500) : "",
			uploader: String(raw.uploader || raw.channel || ""),
			uploaderId: String(raw.uploader_id || raw.channel_id || ""),
			channelUrl: String(raw.channel_url || raw.uploader_url || ""),
			webpageUrl: String(raw.webpage_url || parsed.toString()),
			duration,
			durationString: typeof raw.duration_string === "string" ? raw.duration_string : "",
			uploadDate: typeof raw.upload_date === "string" ? raw.upload_date : "",
			viewCount: typeof raw.view_count === "number" ? raw.view_count : null,
			likeCount: typeof raw.like_count === "number" ? raw.like_count : null,
			commentCount: typeof raw.comment_count === "number" ? raw.comment_count : null,
			isLive: Boolean(raw.is_live),
			categories: Array.isArray(raw.categories) ? raw.categories.map(String).slice(0, 8) : [],
			tags: Array.isArray(raw.tags) ? raw.tags.map(String).slice(0, 25) : [],
			thumbnail:
				(typeof raw.thumbnail === "string" && raw.thumbnail) ||
				(thumbnails.length ? thumbnails[thumbnails.length - 1].url : ""),
			thumbnails,
			chapters,
			subtitles: collectCaptions(raw.subtitles),
			autoCaptions: collectCaptions(raw.automatic_captions),
			formats,
		};
	} finally {
		activeInfoJobs = Math.max(0, activeInfoJobs - 1);
	}
}

function guessMime(ext: string): string {
	const map: Record<string, string> = {
		mp4: "video/mp4",
		webm: "video/webm",
		mkv: "video/x-matroska",
		m4a: "audio/mp4",
		mp3: "audio/mpeg",
		opus: "audio/opus",
		ogg: "audio/ogg",
		wav: "audio/wav",
		flac: "audio/flac",
		srt: "application/x-subrip; charset=utf-8",
		vtt: "text/vtt; charset=utf-8",
		txt: "text/plain; charset=utf-8",
		jpg: "image/jpeg",
		jpeg: "image/jpeg",
		png: "image/png",
		webp: "image/webp",
	};
	return map[ext.toLowerCase()] || "application/octet-stream";
}

function srtToPlainText(srt: string): string {
	return srt
		.replace(/\r/g, "")
		.split("\n")
		.filter((line) => {
			const t = line.trim();
			if (!t) return false;
			if (/^\d+$/.test(t)) return false;
			if (/-->/.test(t)) return false;
			if (/^(WEBVTT|Kind:|Language:)/.test(t)) return false;
			return true;
		})
		.map((l) => l.replace(/<[^>]+>/g, "").trim())
		.filter((l, i, arr) => l && l !== arr[i - 1])
		.join("\n");
}

async function handleMediaDownload(req: Request, urlObj: URL, rateHeaders: Record<string, string>) {
	const targetRaw = urlObj.searchParams.get("url") || "";
	const parsed = await assertSafePublicUrl(targetRaw);

	if (activeDownloadJobs >= MAX_DOWNLOAD_CONCURRENCY) {
		return jsonResponse(
			req,
			{ error: "Server download queue is full (3 active jobs max). Please wait a few seconds and retry." },
			503,
			rateHeaders,
		);
	}

	const mode = (urlObj.searchParams.get("mode") || "video").toLowerCase();
	const quality = (urlObj.searchParams.get("quality") || "best").toLowerCase();
	const container = (urlObj.searchParams.get("container") || "mp4").toLowerCase();
	const audioFormat = (urlObj.searchParams.get("audioFormat") || "mp3").toLowerCase();
	const audioBitrate = urlObj.searchParams.get("audioBitrate") || "192";
	const formatId = (urlObj.searchParams.get("formatId") || "").trim();
	const startTime = parseSeconds(urlObj.searchParams.get("start"));
	const endTime = parseSeconds(urlObj.searchParams.get("end"));
	const subLang = (urlObj.searchParams.get("subLang") || "en").trim();
	const embedMeta = urlObj.searchParams.get("embedMetadata") === "1";
	const embedThumb = urlObj.searchParams.get("embedThumbnail") === "1";
	const embedSubs = urlObj.searchParams.get("embedSubs") === "1";
	const removeSponsor = urlObj.searchParams.get("sponsorblock") === "1";
	const itemIndexRaw = urlObj.searchParams.get("itemIndex");
	const titleHint = sanitizeFilename(urlObj.searchParams.get("title") || "", "sopkit-media");

	if (!["video", "audio", "format"].includes(mode)) {
		return jsonResponse(req, { error: "Invalid mode. Choose video, audio, or format." }, 400, rateHeaders);
	}
	if (!["mp4", "webm", "mkv"].includes(container)) {
		return jsonResponse(req, { error: "Invalid container. Choose mp4, webm, or mkv." }, 400, rateHeaders);
	}
	if (!["mp3", "m4a", "opus", "wav", "flac"].includes(audioFormat)) {
		return jsonResponse(req, { error: "Invalid audio format." }, 400, rateHeaders);
	}
	if (!["320", "256", "192", "128", "96"].includes(audioBitrate)) {
		return jsonResponse(req, { error: "Invalid audio bitrate." }, 400, rateHeaders);
	}
	if (formatId && !SAFE_ID_RE.test(formatId)) {
		return jsonResponse(req, { error: "Invalid formatId." }, 400, rateHeaders);
	}
	if (embedSubs && !SAFE_LANG_RE.test(subLang)) {
		return jsonResponse(req, { error: "Invalid subtitle language." }, 400, rateHeaders);
	}

	let itemIndex: number | null = null;
	if (itemIndexRaw) {
		itemIndex = Number(itemIndexRaw);
		if (!Number.isInteger(itemIndex) || itemIndex < 1 || itemIndex > 50) {
			return jsonResponse(req, { error: "itemIndex must be between 1 and 50." }, 400, rateHeaders);
		}
	}

	activeDownloadJobs++;
	const jobId = crypto.randomUUID();
	const jobDir = path.join(TMP_ROOT, jobId);
	await fsp.mkdir(jobDir, { recursive: true });
	const cleanupJob = () => fsp.rm(jobDir, { recursive: true, force: true }).catch(() => {});

	try {
		const args = [
			...baseYtdlpArgs(),
			"--max-filesize",
			MAX_DOWNLOAD_BYTES,
			"--match-filter",
			`!is_live & duration <=? ${MAX_VIDEO_DURATION_SECONDS}`,
			"-o",
			path.join(jobDir, "media.%(ext)s"),
			...(itemIndex ? ["--playlist-items", String(itemIndex)] : ["--no-playlist"]),
		];

		if (mode === "audio") {
			args.push(
				"-f",
				"bestaudio/best",
				"-x",
				"--audio-format",
				audioFormat,
				"--audio-quality",
				`${audioBitrate}K`,
			);
			if (embedThumb && ["mp3", "m4a", "flac", "opus"].includes(audioFormat)) {
				args.push("--embed-thumbnail");
			}
		} else if (mode === "format" && formatId) {
			args.push("-f", `${formatId}+bestaudio/best/${formatId}`, "--merge-output-format", container);
		} else {
			const maxHeight = ["2160", "1440", "1080", "720", "480", "360", "240"].includes(quality) ? quality : "";
			const selector = maxHeight
				? container === "mp4"
					? `bv*[height<=${maxHeight}][ext=mp4]+ba[ext=m4a]/bv*[height<=${maxHeight}]+ba/b[height<=${maxHeight}]/b`
					: `bv*[height<=${maxHeight}]+ba/b[height<=${maxHeight}]/b`
				: container === "mp4"
					? "bv*[ext=mp4]+ba[ext=m4a]/bv*+ba/b"
					: "bv*+ba/b";
			args.push("-f", selector, "--merge-output-format", container);
			if (embedThumb && ["mp4", "mkv"].includes(container)) {
				args.push("--embed-thumbnail");
			}
			if (embedSubs) {
				args.push("--write-subs", "--write-auto-subs", "--sub-langs", subLang, "--embed-subs");
			}
		}

		if (embedMeta) args.push("--add-metadata");
		if (removeSponsor) args.push("--sponsorblock-remove", "sponsor,selfpromo");
		if (startTime || endTime) {
			const s = startTime || "0";
			const e = endTime || "inf";
			args.push("--download-sections", `*${s}-${e}`, "--force-keyframes-at-cuts");
		}

		args.push(parsed.toString());

		await execBinary(YTDLP_BIN, args, { timeoutMs: 10 * 60_000, signal: req.signal });

		const files = (await fsp.readdir(jobDir)).filter((f) => !f.endsWith(".part") && !f.endsWith(".ytdl"));
		if (!files.length) {
			throw new Error("No downloadable media file was produced (live stream, private media, or exceeds 4h / 1.5GB limit).");
		}
		files.sort((a, b) => fs.statSync(path.join(jobDir, b)).size - fs.statSync(path.join(jobDir, a)).size);
		const filePath = path.join(jobDir, files[0]);
		const stat = await fsp.stat(filePath);
		const ext = path.extname(files[0]).replace(".", "") || (mode === "audio" ? audioFormat : container);
		const downloadName = `${titleHint}.${ext}`;

		const nodeStream = fs.createReadStream(filePath);
		const webStream = new ReadableStream({
			start(controller) {
				nodeStream.on("data", (chunk) => controller.enqueue(chunk));
				nodeStream.on("end", () => {
					controller.close();
					void cleanupJob();
				});
				nodeStream.on("error", (err) => {
					controller.error(err);
					void cleanupJob();
				});
			},
			cancel() {
				nodeStream.destroy();
				void cleanupJob();
			},
		});

		activeDownloadJobs = Math.max(0, activeDownloadJobs - 1);
		return new Response(webStream, {
			status: 200,
			headers: {
				"Content-Type": guessMime(ext),
				"Content-Length": String(stat.size),
				"Content-Disposition": `attachment; filename="${downloadName.replace(/"/g, "")}"`,
				"Cache-Control": "no-store",
				...buildCorsHeaders(req),
				...rateHeaders,
			},
		});
	} catch (err) {
		activeDownloadJobs = Math.max(0, activeDownloadJobs - 1);
		await cleanupJob();
		throw err;
	}
}

async function handleSubtitleDownload(req: Request, urlObj: URL, rateHeaders: Record<string, string>) {
	const parsed = await assertSafePublicUrl(urlObj.searchParams.get("url") || "");
	const lang = (urlObj.searchParams.get("lang") || "en").trim();
	const fmt = (urlObj.searchParams.get("format") || "srt").toLowerCase();
	const titleHint = sanitizeFilename(urlObj.searchParams.get("title") || "", "subtitles");
	if (!SAFE_LANG_RE.test(lang)) return jsonResponse(req, { error: "Invalid subtitle language." }, 400, rateHeaders);
	if (!["srt", "vtt", "txt"].includes(fmt)) return jsonResponse(req, { error: "Format must be srt, vtt, or txt." }, 400, rateHeaders);

	const jobDir = path.join(TMP_ROOT, crypto.randomUUID());
	await fsp.mkdir(jobDir, { recursive: true });
	try {
		const subFmt = fmt === "vtt" ? "vtt" : "srt";
		const args = [
			...baseYtdlpArgs(),
			"--no-playlist",
			"--skip-download",
			"--write-subs",
			"--write-auto-subs",
			"--sub-langs",
			lang,
			"--sub-format",
			subFmt,
			"--convert-subs",
			subFmt,
			"-o",
			path.join(jobDir, "sub.%(ext)s"),
			parsed.toString(),
		];
		await execBinary(YTDLP_BIN, args, { timeoutMs: 45_000, signal: req.signal });
		const files = await fsp.readdir(jobDir);
		const subFile = files.find((f) => f.endsWith(`.${subFmt}`));
		if (!subFile) throw new Error(`No ${lang} subtitle track found for this media.`);
		const rawText = await fsp.readFile(path.join(jobDir, subFile), "utf8");
		const content = fmt === "txt" ? srtToPlainText(rawText) : rawText;

		if (urlObj.searchParams.get("preview") === "1") {
			return jsonResponse(req, { lang, format: fmt, content }, 200, rateHeaders);
		}
		return new Response(content, {
			status: 200,
			headers: {
				"Content-Type": guessMime(fmt),
				"Content-Disposition": `attachment; filename="${titleHint}-${lang}.${fmt}"`,
				"Cache-Control": "no-store",
				...buildCorsHeaders(req),
				...rateHeaders,
			},
		});
	} finally {
		await fsp.rm(jobDir, { recursive: true, force: true }).catch(() => {});
	}
}

async function handleThumbnailProxy(req: Request, urlObj: URL, rateHeaders: Record<string, string>) {
	const rawThumb = urlObj.searchParams.get("url") || "";
	const titleHint = sanitizeFilename(urlObj.searchParams.get("title") || "", "thumbnail");
	// Checks the address again after every redirect; fetch's own "follow" would not.
	const { resp } = await safeTraceFetch(rawThumb, req.signal);
	if (!resp.ok || !resp.body) throw new Error(`Failed to fetch thumbnail (${resp.status}).`);
	const contentType = (resp.headers.get("content-type") || "image/jpeg").split(";")[0].trim().toLowerCase();
	// A page or an SVG served from our address could run scripts there.
	if (!/^image\/[a-z0-9.+-]+$/.test(contentType) || contentType.includes("xml")) {
		await resp.body.cancel();
		throw new Error("That address did not answer with a picture.");
	}
	const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
	return new Response(resp.body, {
		status: 200,
		headers: {
			"Content-Type": contentType,
			"Content-Disposition": `attachment; filename="${titleHint}.${ext}"`,
			"Cache-Control": "public, max-age=3600",
			...buildCorsHeaders(req),
			...rateHeaders,
		},
	});
}

async function handleSslCheck(rawDomain: string) {
	const domain = assertValidHostname(rawDomain);
	const records = await dns.lookup(domain, { all: true });
	if (records.some((rec) => isPrivateIp(rec.address))) {
		throw new Error("Resolved destination points to a blocked private network.");
	}
	return new Promise((resolve, reject) => {
		const socket = tls.connect(
			{
				host: records[0].address,
				port: 443,
				servername: domain,
				rejectUnauthorized: false,
				timeout: 10_000,
			},
			() => {
				try {
					const cert = socket.getPeerCertificate(true);
					const proto = socket.getProtocol() || "TLS";
					const cipher = socket.getCipher();
					const authorized = socket.authorized;
					const authErr = socket.authorizationError ? String(socket.authorizationError) : null;
					socket.end();
					if (!cert || !cert.valid_to) {
						reject(new Error("No TLS certificate presented by host."));
						return;
					}
					const expiresMs = Date.parse(cert.valid_to);
					const daysLeft = Math.floor((expiresMs - Date.now()) / (1000 * 60 * 60 * 24));
					const issuer =
						(cert.issuer?.O as string) || (cert.issuer?.CN as string) || "Unknown Issuer";
					const subject = (cert.subject?.CN as string) || domain;
					const altNames = typeof cert.subjectaltname === "string"
						? cert.subjectaltname.split(",").map((s) => s.trim().replace(/^DNS:/, "")).slice(0, 20)
						: [];
					resolve({
						domain,
						valid: authorized && daysLeft >= 0,
						authorized,
						authorizationError: authErr,
						issuer,
						subject,
						validFrom: cert.valid_from,
						validTo: cert.valid_to,
						expires: new Date(expiresMs).toISOString().slice(0, 10),
						daysLeft,
						protocol: proto,
						cipher: cipher ? `${cipher.name} (${cipher.version})` : "",
						serialNumber: cert.serialNumber || "",
						altNames,
					});
				} catch (err) {
					socket.destroy();
					reject(err);
				}
			},
		);
		socket.on("timeout", () => {
			socket.destroy();
			reject(new Error("TLS connection timed out."));
		});
		socket.on("error", (err) => {
			reject(new Error(err.message || "TLS handshake failed."));
		});
	});
}

const SECURITY_HEADERS: Array<{ key: string; weight: number; desc: string; check?: RegExp }> = [
	{ key: "strict-transport-security", weight: 18, desc: "HSTS enforces HTTPS connections" },
	{ key: "content-security-policy", weight: 20, desc: "CSP mitigates XSS and script injection" },
	{ key: "x-frame-options", weight: 14, desc: "Clickjacking defense (DENY or SAMEORIGIN)", check: /DENY|SAMEORIGIN/i },
	{ key: "x-content-type-options", weight: 12, desc: "Prevents MIME-type sniffing", check: /nosniff/i },
	{ key: "referrer-policy", weight: 12, desc: "Controls Referer header leakage" },
	{ key: "permissions-policy", weight: 12, desc: "Restricts browser APIs (camera, mic, geolocation)" },
	{ key: "cross-origin-opener-policy", weight: 6, desc: "Isolates browsing context group (COOP)" },
	{ key: "cross-origin-resource-policy", weight: 6, desc: "Guards cross-origin subresource reads (CORP)" },
];

async function safeTraceFetch(rawUrl: string, signal: AbortSignal) {
	let current = (await assertSafePublicUrl(rawUrl)).toString();
	const chain: Array<{ url: string; status: number; location?: string }> = [];
	let finalResp: Response | null = null;
	const started = Date.now();

	for (let hop = 0; hop < 6; hop++) {
		const resp = await fetch(current, {
			method: "GET",
			redirect: "manual",
			headers: { "User-Agent": "SopKit-Inspector/1.0 (+https://sopkit.space)" },
			signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
		});
		const location = resp.headers.get("location") || undefined;
		chain.push({ url: current, status: resp.status, location });
		if (resp.status >= 300 && resp.status < 400 && location) {
			await resp.body?.cancel();
			const next = new URL(location, current).toString();
			current = (await assertSafePublicUrl(next)).toString();
			continue;
		}
		finalResp = resp;
		break;
	}
	if (!finalResp) throw new Error("Too many redirects (exceeded 5 hops).");
	return { finalUrl: current, chain, resp: finalResp, elapsedMs: Date.now() - started };
}

async function handleHeadersCheck(rawUrl: string, signal: AbortSignal) {
	const { finalUrl, chain, resp, elapsedMs } = await safeTraceFetch(rawUrl, signal);
	await resp.body?.cancel();

	const headers: Record<string, string> = {};
	resp.headers.forEach((value, key) => {
		headers[key.toLowerCase()] = value;
	});

	let score = 0;
	const issues: string[] = [];
	const passed: string[] = [];

	for (const item of SECURITY_HEADERS) {
		const val = headers[item.key];
		if (val && (!item.check || item.check.test(val))) {
			score += item.weight;
			passed.push(`${item.key}: ${val.slice(0, 120)}`);
		} else if (val) {
			issues.push(`${item.key}: present ("${val.slice(0, 80)}") but weak — ${item.desc}`);
		} else {
			issues.push(`${item.key}: missing — ${item.desc}`);
		}
	}

	return {
		finalUrl,
		status: resp.status,
		statusText: resp.statusText,
		elapsedMs,
		redirectChain: chain,
		headers,
		score: Math.min(100, score),
		passed,
		issues,
	};
}

async function handleDomainCheck(rawDomain: string, signal: AbortSignal) {
	const domain = assertValidHostname(rawDomain);
	const [a, aaaa, mx, txt, ns, dmarcTxt, rdap] = await Promise.all([
		dns.resolve4(domain).catch(() => []),
		dns.resolve6(domain).catch(() => []),
		dns.resolveMx(domain).catch(() => []),
		dns.resolveTxt(domain).then((r) => r.map((chunks) => chunks.join(""))).catch(() => []),
		dns.resolveNs(domain).catch(() => []),
		dns.resolveTxt(`_dmarc.${domain}`).then((r) => r.map((chunks) => chunks.join(""))).catch(() => []),
		fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
			headers: { Accept: "application/rdap+json, application/json" },
			signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
		})
			.then(async (r) => (r.ok ? ((await r.json()) as Record<string, unknown>) : null))
			.catch(() => null),
	]);

	let createdDate: string | null = null;
	let expiresDate: string | null = null;
	let registrar: string | null = null;
	let ageDays: number | null = null;

	if (rdap) {
		const events = Array.isArray(rdap.events) ? (rdap.events as Array<{ eventAction?: string; eventDate?: string }>) : [];
		const regEvt = events.find((e) => e.eventAction === "registration");
		const expEvt = events.find((e) => e.eventAction === "expiration");
		if (regEvt?.eventDate) {
			createdDate = regEvt.eventDate.slice(0, 10);
			const ms = Date.parse(regEvt.eventDate);
			if (Number.isFinite(ms)) ageDays = Math.floor((Date.now() - ms) / (1000 * 60 * 60 * 24));
		}
		if (expEvt?.eventDate) expiresDate = expEvt.eventDate.slice(0, 10);

		const entities = Array.isArray(rdap.entities) ? (rdap.entities as Array<{ roles?: string[]; vcardArray?: unknown[] }>) : [];
		const regEntity = entities.find((e) => Array.isArray(e.roles) && e.roles.includes("registrar"));
		if (regEntity && Array.isArray(regEntity.vcardArray) && Array.isArray(regEntity.vcardArray[1])) {
			const fn = (regEntity.vcardArray[1] as Array<[string, unknown, unknown, unknown]>).find((row) => row[0] === "fn");
			if (fn && typeof fn[3] === "string") registrar = fn[3];
		}
	}

	const flags: string[] = [];
	let score = 45;
	if (a.length || aaaa.length) {
		score += 15;
		flags.push(`Resolves to ${a.length + aaaa.length} IP address(es)`);
	} else {
		score -= 20;
		flags.push("Domain has no A/AAAA DNS records");
	}
	if (mx.length) {
		score += 5;
		flags.push(`${mx.length} MX mail record(s) configured`);
	}
	if (txt.some((t) => t.includes("v=spf1"))) {
		score += 10;
		flags.push("SPF email policy present");
	} else {
		flags.push("No SPF record found");
	}
	if (dmarcTxt.some((t) => t.includes("v=DMARC1"))) {
		score += 10;
		flags.push("DMARC email authentication policy present");
	} else {
		flags.push("No DMARC record found");
	}
	if (ageDays !== null) {
		if (ageDays >= 365) {
			score += 15;
			flags.push(`Established domain (${Math.floor(ageDays / 365)}y ${ageDays % 365}d old, registered ${createdDate})`);
		} else if (ageDays < 30) {
			score -= 15;
			flags.push(`Newly registered domain (${ageDays} days old)`);
		} else {
			flags.push(`Domain age: ${ageDays} days (registered ${createdDate})`);
		}
	}

	return {
		domain,
		score: Math.max(0, Math.min(100, score)),
		flags,
		registrar,
		createdDate,
		expiresDate,
		ageDays,
		dns: { a, aaaa, mx: mx.map((m) => `${m.priority} ${m.exchange}`), ns, hasSpf: txt.some((t) => t.includes("v=spf1")), hasDmarc: dmarcTxt.some((t) => t.includes("v=DMARC1")) },
	};
}

function matchTag(html: string, re: RegExp): string {
	return (html.match(re)?.[1] || "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim();
}

/** Cuts out every <tag>...</tag> in one pass. An expression would rescan the page for each unclosed tag. */
function dropBlocks(html: string, tag: string): string {
	const lower = html.replace(/[A-Z]/g, (c) => c.toLowerCase());
	const close = `</${tag}>`;
	let out = "";
	let at = 0;
	for (;;) {
		const start = lower.indexOf(`<${tag}`, at);
		const end = start === -1 ? -1 : lower.indexOf(close, start);
		if (end === -1) return out + html.slice(at);
		out += `${html.slice(at, start)} `;
		at = end + close.length;
	}
}

function matchMeta(html: string, attr: "name" | "property", key: string): string {
	const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const re1 = new RegExp(`<meta[^<>]{0,2000}?${attr}=["']${escaped}["'][^<>]{0,2000}?content=["']([^"']{0,5000})["']`, "i");
	const re2 = new RegExp(`<meta[^<>]{0,2000}?content=["']([^"']{0,5000})["'][^<>]{0,2000}?${attr}=["']${escaped}["']`, "i");
	return matchTag(html, re1) || matchTag(html, re2);
}

async function handleMetaCheck(rawUrl: string, signal: AbortSignal) {
	const { finalUrl, chain, resp, elapsedMs } = await safeTraceFetch(rawUrl, signal);
	const contentType = resp.headers.get("content-type") || "";
	if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
		await resp.body?.cancel();
		throw new Error(`Expected HTML page, got ${contentType || "unknown content type"}.`);
	}
	const reader = resp.body?.getReader();
	let html = "";
	if (reader) {
		const decoder = new TextDecoder();
		let total = 0;
		while (total < 1_000_000) {
			const { done, value } = await reader.read();
			if (done) break;
			total += value.byteLength;
			html += decoder.decode(value, { stream: true });
		}
		await reader.cancel();
	}

	const title = matchTag(html, /<title[^<>]{0,500}>([\s\S]{0,5000}?)<\/title>/i);
	const description = matchMeta(html, "name", "description");
	const robots = matchMeta(html, "name", "robots");
	const canonical =
		matchTag(html, /<link[^<>]{0,2000}?rel=["']canonical["'][^<>]{0,2000}?href=["']([^"']{0,5000})["']/i) ||
		matchTag(html, /<link[^<>]{0,2000}?href=["']([^"']{0,5000})["'][^<>]{0,2000}?rel=["']canonical["']/i);
	const ogTitle = matchMeta(html, "property", "og:title");
	const ogDescription = matchMeta(html, "property", "og:description");
	const ogImage = matchMeta(html, "property", "og:image");
	const twitterCard = matchMeta(html, "name", "twitter:card");

	const h1Count = (html.match(/<h1\b/gi) || []).length;
	const h2Count = (html.match(/<h2\b/gi) || []).length;
	const imgTags = html.match(/<img\b[^<>]*>/gi) || [];
	const imgsWithAlt = imgTags.filter((tag) => /\balt=["'][^"']+["']/i.test(tag)).length;
	const wordCount = dropBlocks(dropBlocks(html, "script"), "style")
		.replace(/<[^<>]+>/g, " ")
		.trim()
		.split(/\s+/)
		.filter(Boolean).length;

	return {
		finalUrl,
		status: resp.status,
		elapsedMs,
		redirectChain: chain,
		title,
		description,
		robots,
		canonical,
		ogTitle,
		ogDescription,
		ogImage,
		twitterCard,
		h1Count,
		h2Count,
		imageCount: imgTags.length,
		imgsWithAlt,
		wordCount,
	};
}

const server = Bun.serve({
	hostname: HOST,
	port: PORT,
	idleTimeout: 255,
	async fetch(req, srv) {
		const urlObj = new URL(req.url);
		if (req.method === "OPTIONS") {
			return new Response(null, { status: 204, headers: buildCorsHeaders(req) });
		}

		const clientIp = getClientIp(req, srv);

		try {
			if (urlObj.pathname === "/health" && req.method === "GET") {
				const versions = await getBinaryVersions();
				return jsonResponse(req, {
					status: "healthy",
					service: "sopkit-api",
					timestamp: new Date().toISOString(),
					ytdlpVersion: versions.ytdlp,
					ffmpegVersion: versions.ffmpeg,
					activeInfoJobs,
					activeDownloadJobs,
					limits: RATE_RULES,
				});
			}

			if (urlObj.pathname === "/v1/media/info" && (req.method === "POST" || req.method === "GET")) {
				const rate = checkRateLimit(clientIp, RATE_RULES.info);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) {
					return jsonResponse(req, { error: "Rate limit exceeded. Try again shortly." }, 429, rHeaders);
				}
				let targetUrl = urlObj.searchParams.get("url") || "";
				let playlist = urlObj.searchParams.get("playlist") === "1";
				if (req.method === "POST") {
					const body = (await req.json().catch(() => ({}))) as { url?: string; playlist?: boolean };
					targetUrl = body.url || targetUrl;
					playlist = Boolean(body.playlist ?? playlist);
				}
				const data = await handleMediaInfo(targetUrl, playlist, req.signal);
				return jsonResponse(req, data, 200, rHeaders);
			}

			if (urlObj.pathname === "/v1/media/download" && req.method === "GET") {
				const rate = checkRateLimit(clientIp, RATE_RULES.download);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) {
					return jsonResponse(
						req,
						{ error: `Download limit reached (max ${RATE_RULES.download.maxRequests} per 5 min). Retry in ${rate.retryAfter}s.` },
						429,
						rHeaders,
					);
				}
				return await handleMediaDownload(req, urlObj, rHeaders);
			}

			if (urlObj.pathname === "/v1/media/subtitle" && req.method === "GET") {
				const rate = checkRateLimit(clientIp, RATE_RULES.asset);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) {
					return jsonResponse(req, { error: "Rate limit exceeded." }, 429, rHeaders);
				}
				return await handleSubtitleDownload(req, urlObj, rHeaders);
			}

			if (urlObj.pathname === "/v1/media/thumbnail" && req.method === "GET") {
				const rate = checkRateLimit(clientIp, RATE_RULES.asset);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) {
					return jsonResponse(req, { error: "Rate limit exceeded." }, 429, rHeaders);
				}
				return await handleThumbnailProxy(req, urlObj, rHeaders);
			}

			if (urlObj.pathname === "/v1/net/ssl" && req.method === "GET") {
				const rate = checkRateLimit(clientIp, RATE_RULES.net);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) return jsonResponse(req, { error: "Rate limit exceeded." }, 429, rHeaders);
				const data = await handleSslCheck(urlObj.searchParams.get("domain") || "");
				return jsonResponse(req, data, 200, rHeaders);
			}

			if (urlObj.pathname === "/v1/net/headers" && req.method === "GET") {
				const rate = checkRateLimit(clientIp, RATE_RULES.net);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) return jsonResponse(req, { error: "Rate limit exceeded." }, 429, rHeaders);
				const data = await handleHeadersCheck(urlObj.searchParams.get("url") || "", req.signal);
				return jsonResponse(req, data, 200, rHeaders);
			}

			if (urlObj.pathname === "/v1/net/domain" && req.method === "GET") {
				const rate = checkRateLimit(clientIp, RATE_RULES.net);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) return jsonResponse(req, { error: "Rate limit exceeded." }, 429, rHeaders);
				const data = await handleDomainCheck(urlObj.searchParams.get("domain") || "", req.signal);
				return jsonResponse(req, data, 200, rHeaders);
			}

			if (urlObj.pathname === "/v1/net/meta" && req.method === "GET") {
				const rate = checkRateLimit(clientIp, RATE_RULES.net);
				const rHeaders = rateLimitHeaders(rate);
				if (!rate.allowed) return jsonResponse(req, { error: "Rate limit exceeded." }, 429, rHeaders);
				const data = await handleMetaCheck(urlObj.searchParams.get("url") || "", req.signal);
				return jsonResponse(req, data, 200, rHeaders);
			}

			return jsonResponse(req, { error: "Endpoint not found." }, 404);
		} catch (error) {
			const status =
				typeof (error as { status?: number })?.status === "number"
					? (error as { status: number }).status
					: /blocked|invalid|malformed|only http/i.test((error as Error).message || "")
						? 400
						: 502;
			return jsonResponse(req, { error: (error as Error).message || "Request failed." }, status);
		}
	},
});

console.log(`SopKit API listening on http://${server.hostname}:${server.port}`);

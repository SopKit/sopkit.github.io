import { startBloodEncoder } from "./blood-encoder";
import { encodeGifFrame } from "./encode-gif";

// Message in: { frame, options } as encodeGifFrame takes them.
// Message out: { bytes }, or { error } when the frame could not be made.
// The WebAssembly encoder goes first. When it is blocked, late, not supported or broken, the JavaScript one
// takes its place and writes the same bytes.
const DOWNLOAD_LIMIT_MS = 4000;

async function startFast() {
	const response = await fetch(new URL("/vendor/blood/gif.wasm", self.location.origin), { signal: AbortSignal.timeout(DOWNLOAD_LIMIT_MS) });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return startBloodEncoder(await response.arrayBuffer());
}

const giveUp = (error) => {
	console.warn("The GIF module is not used:", error);
	return null;
};
let fast = startFast().catch(giveUp);

self.onmessage = async ({ data: { frame, options } }) => {
	let bytes;
	try {
		bytes = (await fast)?.(frame, options);
	} catch (error) {
		// After a crash the module cannot be used again.
		fast = giveUp(error);
	}
	try {
		bytes ??= encodeGifFrame(frame, options);
		self.postMessage({ bytes }, [bytes.buffer]);
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : String(error) });
	}
};

import { digestFile } from "./digest-file";

// Message in: { file, algorithms, key, wholeFileLimit }, one file at a time.
// Messages out: any number of { bytes } with what was read since the last one, then { digests } or { error }.
self.onmessage = async ({ data: { file, algorithms, key, wholeFileLimit } }) => {
	try {
		const digests = await digestFile(file, algorithms, { key, wholeFileLimit, onBytes: (bytes) => self.postMessage({ bytes }) });
		self.postMessage({ digests });
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : String(error) });
	}
};

import { packFile } from "./zip-pack";

// Message in: { file, method, sample }, one file at a time.
// Messages out: any number of { bytes } read and { data } packed, then { result } or { error, cannotRead }.
self.onmessage = async ({ data: job }) => {
	try {
		const result = await packFile(job, {
			onBytes: (bytes) => self.postMessage({ bytes }),
			onData: (data) => self.postMessage({ data }, [data.buffer]),
		});
		self.postMessage({ result });
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : String(error), cannotRead: error instanceof DOMException });
	}
};

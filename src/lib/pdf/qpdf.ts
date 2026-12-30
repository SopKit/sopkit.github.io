/**
 * Runs qpdf (WebAssembly, served from this site) in a worker that is closed after each job.
 * The file is `/input.pdf` for qpdf, and `args` must write `/output.pdf`.
 */
export async function runQpdf(input: Blob, args: string[]): Promise<Uint8Array> {
	const script = new URL("/vendor/qpdf/qpdf.js", location.origin).href;
	const wasm = new URL("/vendor/qpdf/qpdf.wasm", location.origin).href;
	const workerURL = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }));
	let worker: Worker | undefined;
	try {
		worker = new Worker(workerURL);
		const running = worker;
		const bytes = await input.arrayBuffer();
		return await new Promise((resolve, reject) => {
			running.onmessage = ({ data }) => (data.error ? reject(new Error(data.error)) : resolve(data.output));
			running.onerror = (event) => reject(new Error(event.message || "The PDF worker failed to start."));
			running.postMessage({ script, wasm, input: bytes, args }, [bytes]);
		});
	} finally {
		worker?.terminate();
		URL.revokeObjectURL(workerURL);
	}
}

const WORKER = `self.onmessage = async ({ data }) => {
	const logs = [];
	// This build ignores print and printErr and writes to the console, so the reason of a failure is caught there.
	for (const name of ["log", "warn", "error"]) self.console[name] = (...parts) => logs.push(parts.join(" "));
	try {
		importScripts(data.script);
		const qpdf = await self.Module({
			locateFile: (name) => (name.endsWith(".wasm") ? data.wasm : name),
			noExitRuntime: true,
		});
		qpdf.FS.writeFile("/input.pdf", new Uint8Array(data.input));
		// 3 means that qpdf wrote the file and has a remark about it.
		const status = qpdf.callMain(data.args);
		if (status && status !== 3) throw new Error("PDF command exited with status " + status + ". " + logs.join("\\n"));
		const output = qpdf.FS.readFile("/output.pdf");
		self.postMessage({ output }, [output.buffer]);
	} catch (error) {
		self.postMessage({ error: error.message || logs.join("\\n") || "The PDF worker stopped." });
	}
};`;

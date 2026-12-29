export interface Drawing {
	markup: string;
	width: number;
	height: number;
}

/**
 * Keeps one hidden renderer page open, so that Mermaid is loaded once and not with every change.
 * The page sits at /renderers/diagram/ and is shared with the sequence diagram maker.
 */
export class DiagramRenderer {
	private frame: HTMLIFrameElement | null = null;
	private ready: Promise<Window> | null = null;
	private stop: (() => void) | null = null;

	private open(): Promise<Window> {
		this.ready ??= new Promise((resolve, reject) => {
			const frame = document.createElement("iframe");
			this.frame = frame;
			frame.title = "Diagram renderer";
			frame.setAttribute("aria-hidden", "true");
			frame.tabIndex = -1;
			frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
			// Mermaid measures text, so the page needs a real size.
			frame.style.cssText = "position:fixed;left:-10000px;top:0;width:1200px;height:900px;border:0";
			const listen = ({ source, origin, data }: MessageEvent) => {
				if (source !== frame.contentWindow || origin !== location.origin || data !== "diagram-renderer-ready") return;
				window.removeEventListener("message", listen);
				clearTimeout(timer);
				resolve(frame.contentWindow as Window);
			};
			const timer = setTimeout(() => {
				this.close();
				reject(new Error("The diagram renderer did not start. Check the connection and try again."));
			}, 20_000);
			this.stop = () => {
				window.removeEventListener("message", listen);
				clearTimeout(timer);
			};
			window.addEventListener("message", listen);
			frame.src = "/renderers/diagram/";
			document.body.append(frame);
		});
		return this.ready;
	}

	async draw(input: string, theme: string): Promise<Drawing> {
		const target = await this.open();
		return new Promise((resolve, reject) => {
			const channel = new MessageChannel();
			const timer = setTimeout(() => {
				// The page may hang on this diagram: the next one gets a new page.
				this.close();
				reject(new Error("Drawing took longer than 20 seconds. Try a smaller diagram."));
			}, 20_000);
			channel.port1.onmessage = ({ data }: MessageEvent<Drawing & { error?: string }>) => {
				clearTimeout(timer);
				channel.port1.close();
				if (data.error) reject(new Error(data.error));
				else resolve(data);
			};
			target.postMessage({ input, theme }, location.origin, [channel.port2]);
		});
	}

	close() {
		this.stop?.();
		this.frame?.remove();
		this.frame = null;
		this.ready = null;
	}
}

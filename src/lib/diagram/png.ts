/** Draws an SVG text on a canvas and returns it as a PNG. */
export async function toPng(markup: string, width: number, height: number): Promise<Blob> {
	if (width > 8192 || height > 8192 || width * height > 40_000_000) throw new Error("This picture is too large for a PNG. Choose a smaller PNG size or download the SVG.");
	const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
	try {
		const image = new Image();
		image.src = url;
		await image.decode();
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		canvas.getContext("2d")?.drawImage(image, 0, 0, width, height);
		return await new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The browser could not make the PNG."))), "image/png"));
	} finally {
		URL.revokeObjectURL(url);
	}
}

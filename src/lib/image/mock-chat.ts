/** Draws a made-up chat on a canvas, always with a line that says it is one. */

export interface MockMessage {
	id: number;
	isMine: boolean;
	text: string;
	time: string;
}

export type MockLook = "green" | "blue" | "sky";

export const MOCK_LOOKS: { value: MockLook; label: string }[] = [
	{ value: "green", label: "Green bubbles" },
	{ value: "blue", label: "Blue bubbles" },
	{ value: "sky", label: "Sky background" },
];

const COLOURS: Record<MockLook, { page: string; header: string; headerText: string; mine: string; mineText: string; theirs: string; theirsText: string }> = {
	green: { page: "#ece5dd", header: "#0b5d52", headerText: "#ffffff", mine: "#dcf8c6", mineText: "#222222", theirs: "#ffffff", theirsText: "#222222" },
	blue: { page: "#ffffff", header: "#f2f2f4", headerText: "#111111", mine: "#0a6cdf", mineText: "#ffffff", theirs: "#e9e9eb", theirsText: "#111111" },
	sky: { page: "#a9cbe8", header: "#41688c", headerText: "#ffffff", mine: "#effdde", mineText: "#1a1a1a", theirs: "#ffffff", theirsText: "#1a1a1a" },
};

export const MOCK_WIDTH = 360;
export const MOCK_NOTE = "Made-up chat, not a real conversation";
const FONT = "Arial, Helvetica, sans-serif";

/** Break text to fit `max`, measuring with `width`. Words longer than a line are cut. */
export function wrapText(text: string, max: number, width: (text: string) => number): string[] {
	const lines: string[] = [];
	for (const paragraph of text.split("\n")) {
		let line = "";
		for (const word of paragraph.split(/\s+/).filter(Boolean)) {
			const joined = line ? `${line} ${word}` : word;
			if (width(joined) <= max) {
				line = joined;
				continue;
			}
			if (line) lines.push(line);
			line = "";
			for (const sign of word) {
				if (line && width(line + sign) > max) {
					lines.push(line);
					line = "";
				}
				line += sign;
			}
		}
		lines.push(line);
	}
	return lines;
}

export function drawMockChat(canvas: HTMLCanvasElement, chat: { name: string; look: MockLook; messages: readonly MockMessage[] }, scale = 2): void {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const colours = COLOURS[chat.look];
	const bubbleMax = 250;
	ctx.font = `15px ${FONT}`;
	const width = (text: string) => ctx.measureText(text).width;
	const rows = chat.messages.map((message) => {
		const lines = wrapText(message.text, bubbleMax - 24, width);
		const inner = Math.max(...lines.map(width), message.time ? 58 : 0);
		return { message, lines, width: inner + 24, height: lines.length * 20 + 14 + (message.time ? 14 : 0) };
	});
	const height = 56 + 16 + rows.reduce((sum, row) => sum + row.height + 8, 0) + 12 + 30;
	canvas.width = MOCK_WIDTH * scale;
	canvas.height = Math.round(height * scale);
	ctx.scale(scale, scale);
	ctx.fillStyle = colours.page;
	ctx.fillRect(0, 0, MOCK_WIDTH, height);
	ctx.fillStyle = colours.header;
	ctx.fillRect(0, 0, MOCK_WIDTH, 56);
	ctx.fillStyle = "#9aa5b1";
	ctx.beginPath();
	ctx.arc(34, 28, 17, 0, Math.PI * 2);
	ctx.fill();
	ctx.textBaseline = "middle";
	ctx.textAlign = "center";
	ctx.fillStyle = "#111111";
	ctx.font = `bold 15px ${FONT}`;
	ctx.fillText([...(chat.name.trim() || "?")][0].toUpperCase(), 34, 29);
	ctx.textAlign = "left";
	ctx.fillStyle = colours.headerText;
	ctx.font = `bold 16px ${FONT}`;
	ctx.fillText(chat.name.trim() || "Name", 62, 29, MOCK_WIDTH - 80);
	let y = 72;
	for (const { message, lines, width: bubbleWidth, height: bubbleHeight } of rows) {
		const x = message.isMine ? MOCK_WIDTH - 12 - bubbleWidth : 12;
		ctx.fillStyle = message.isMine ? colours.mine : colours.theirs;
		ctx.beginPath();
		ctx.roundRect(x, y, bubbleWidth, bubbleHeight, 12);
		ctx.fill();
		ctx.fillStyle = message.isMine ? colours.mineText : colours.theirsText;
		ctx.font = `15px ${FONT}`;
		lines.forEach((line, i) => ctx.fillText(line, x + 12, y + 17 + i * 20));
		if (message.time) {
			ctx.font = `11px ${FONT}`;
			ctx.textAlign = "right";
			ctx.fillText(message.time, x + bubbleWidth - 10, y + bubbleHeight - 10);
			ctx.textAlign = "left";
		}
		y += bubbleHeight + 8;
	}
	ctx.fillStyle = "#222222";
	ctx.fillRect(0, height - 30, MOCK_WIDTH, 30);
	ctx.fillStyle = "#ffffff";
	ctx.font = `12px ${FONT}`;
	ctx.textAlign = "center";
	ctx.fillText(MOCK_NOTE, MOCK_WIDTH / 2, height - 14);
}

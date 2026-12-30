import { describe, expect, test } from "bun:test";
import tools from "@/constants/tools.json";
import { handOver, takeOver } from "@/lib/file-handoff";
import { ALL_NEXT_TOOLS, kindOfFile, nextToolsFor } from "@/lib/next-tools";

const routes = new Set((tools as { categories: Record<string, { tools: { route: string }[] }> }).categories ? Object.values((tools as any).categories).flatMap((category: any) => category.tools.map((tool: { route: string }) => tool.route)) : (tools as any[]).map((tool) => tool.route));

describe("next tools", () => {
	test("every suggested tool has a page", () => {
		const missing = Object.values(ALL_NEXT_TOOLS).flat().filter(({ route }) => !routes.has(route));
		expect(missing).toEqual([]);
	});
	test("the kind comes from the type or the ending", () => {
		expect(kindOfFile("a.pdf")).toBe("pdf");
		expect(kindOfFile("result", "image/png")).toBe("image");
		expect(kindOfFile("Photo.JPG")).toBe("image");
		expect(kindOfFile("notes.txt", "text/plain")).toBeNull();
	});
	test("the tool in use is not suggested again", () => {
		const labels = nextToolsFor("a.pdf", "application/pdf", "/pdf-compressor/").map(({ route }) => route);
		expect(labels).not.toContain("/pdf-compressor");
		expect(labels.length).toBeGreaterThan(3);
	});
});

describe("handing a file to the next tool", () => {
	const pdf = new File(["x"], "a.pdf", { type: "application/pdf" });
	const isPdf = (file: File) => file.name.endsWith(".pdf");
	test("only the page it was meant for gets it, and only once", () => {
		handOver([pdf], "/pdf-sign");
		expect(takeOver("/pdf-merger/", isPdf)).toEqual([]);
		expect(takeOver("/pdf-sign/", isPdf)).toEqual([pdf]);
		expect(takeOver("/pdf-sign/", isPdf)).toEqual([]);
	});
	test("a second file box that cannot use it leaves it for the first", () => {
		handOver([pdf], "/pdf-sign/");
		expect(takeOver("/pdf-sign", () => false)).toEqual([]);
		expect(takeOver("/pdf-sign", isPdf)).toEqual([pdf]);
	});
	test("an old file is forgotten", () => {
		handOver([pdf], "/pdf-sign", 0);
		expect(takeOver("/pdf-sign", isPdf, 121_000)).toEqual([]);
		expect(takeOver("/pdf-sign", isPdf, 1000)).toEqual([]);
	});
});

import { describe, expect, test } from "bun:test";
import { loadModelPreview } from "../../src/lib/engines/model-preview.js";

/** A box of 10 × 20 × 30: volume 6,000 and surface 2,200. */
const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n & 1 ? 10 : 0, n & 2 ? 20 : 0, n & 4 ? 30 : 0]);
const QUADS = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]];
const TRIANGLES = QUADS.flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]);

function stl(triangles = TRIANGLES): File {
	const data = new DataView(new ArrayBuffer(84 + triangles.length * 50));
	data.setUint32(80, triangles.length, true);
	for (const [index, triangle] of triangles.entries()) for (const [corner, vertex] of triangle.entries()) for (const [axis, value] of CORNERS[vertex].entries()) data.setFloat32(84 + index * 50 + 12 + corner * 12 + axis * 4, value, true);
	return new File([data.buffer], "box.stl");
}

const obj = (extra = "") => new File([`# box\n${extra}${CORNERS.map((corner) => `v ${corner.join(" ")}`).join("\n")}\n${QUADS.map((quad) => `f ${quad.map((n) => n + 1).join(" ")}`).join("\n")}\n`], "box.obj");

function gltf(change: (json: Record<string, unknown>) => void = () => {}): { json: Record<string, unknown>; binary: Uint8Array } {
	const binary = new Uint8Array(CORNERS.length * 12 + 36 * 2 + 8 + 32);
	const data = new DataView(binary.buffer);
	CORNERS.flat().forEach((value, index) => data.setFloat32(index * 4, value, true));
	TRIANGLES.flat().forEach((value, index) => data.setUint16(96 + index * 2, value, true));
	data.setFloat32(172, 1, true);
	data.setFloat32(188, 1, true);
	data.setFloat32(192, 1, true);
	const json: Record<string, unknown> = {
		asset: { version: "2.0" },
		scene: 0,
		scenes: [{ nodes: [0] }],
		nodes: [{ mesh: 0, scale: [2, 1, 1] }],
		meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
		accessors: [
			{ bufferView: 0, componentType: 5126, count: 8, type: "VEC3", min: [0, 0, 0], max: [10, 20, 30] },
			{ bufferView: 1, componentType: 5123, count: 36, type: "SCALAR" },
			{ bufferView: 2, componentType: 5126, count: 2, type: "SCALAR", min: [0], max: [1] },
			{ bufferView: 3, componentType: 5126, count: 2, type: "VEC4" },
		],
		bufferViews: [
			{ buffer: 0, byteOffset: 0, byteLength: 96 },
			{ buffer: 0, byteOffset: 96, byteLength: 72 },
			{ buffer: 0, byteOffset: 168, byteLength: 8 },
			{ buffer: 0, byteOffset: 176, byteLength: 32 },
		],
		buffers: [{ byteLength: binary.length }],
		animations: [{ name: "Spin", channels: [{ sampler: 0, target: { node: 0, path: "rotation" } }], samplers: [{ input: 2, output: 3 }] }],
	};
	change(json);
	return { json, binary };
}

function glb(change?: (json: Record<string, unknown>) => void): File {
	const { json, binary } = gltf(change);
	let text = JSON.stringify(json);
	while (text.length % 4) text += " ";
	const head = new DataView(new ArrayBuffer(20));
	[0x46546c67, 2, 28 + text.length + binary.length, text.length, 0x4e4f534a].forEach((value, index) => head.setUint32(index * 4, value, true));
	const middle = new DataView(new ArrayBuffer(8));
	middle.setUint32(0, binary.length, true);
	middle.setUint32(4, 0x004e4942, true);
	return new File([head.buffer, text, middle.buffer, binary as BlobPart], "box.glb");
}

describe("3D model viewer", () => {
	test.each([["binary STL", () => [stl()]], ["OBJ with quads", () => [obj()]]])("measures a box in %s", async (_, files) => {
		const { stats, dispose } = await loadModelPreview(files());
		expect(stats.triangleCount).toBe(12);
		expect(stats.bounds.size).toEqual([10, 20, 30]);
		expect(stats.area).toBeCloseTo(2200, 6);
		expect(stats.volume).toBeCloseTo(6000, 6);
		expect(stats.closed).toBe(true);
		dispose();
	});

	test("says when the surface has a hole", async () => {
		expect((await loadModelPreview([stl(TRIANGLES.slice(1))])).stats.closed).toBe(false);
	});

	test("opens an animated GLB and applies the scale of its node", async () => {
		const { stats, animations } = await loadModelPreview([glb()]);
		expect(stats.bounds.size).toEqual([20, 20, 30]);
		expect(stats.volume).toBeCloseTo(12000, 4);
		expect(stats.units).toBe("meters");
		expect(animations.map((clip: { name: string }) => clip.name)).toEqual(["Spin"]);
	});

	test("does not refuse a GLB with an optional extension it does not know", async () => {
		expect((await loadModelPreview([glb((json) => { json.extensionsUsed = ["VENDOR_note"]; })])).stats.triangleCount).toBe(12);
	});

	test("names what is missing or cannot be read", async () => {
		const { json } = gltf((value) => { value.buffers = [{ byteLength: 208, uri: "parts/box.bin" }]; });
		expect(loadModelPreview([new File([JSON.stringify(json)], "box.gltf")])).rejects.toThrow("Select box.bin together with it");
		expect(loadModelPreview([glb((value) => { value.extensionsRequired = ["KHR_draco_mesh_compression"]; })])).rejects.toThrow("packed with Draco");
		expect(loadModelPreview([new File([(await glb().arrayBuffer()).slice(0, 200)], "cut.glb")])).rejects.toThrow("cut off");
		expect(loadModelPreview([new File(["x"], "a.fbx")])).rejects.toThrow("Choose a GLB");
		expect((await loadModelPreview([obj("mtllib box.mtl\nusemtl red\nvp 1 2\n")])).stats.warnings.join(" ")).toMatch(/skipped: vp.*separate \.mtl/);
	});

	test("opens PLY faces and explains a point cloud", async () => {
		const head = (faces: number) => `ply\nformat ascii 1.0\nelement vertex 8\nproperty float x\nproperty float y\nproperty float z\nelement face ${faces}\nproperty list uchar int vertex_indices\nend_header\n${CORNERS.map((corner) => corner.join(" ")).join("\n")}\n`;
		const { stats } = await loadModelPreview([new File([head(12) + TRIANGLES.map((triangle) => `3 ${triangle.join(" ")}`).join("\n")], "box.ply")]);
		expect(stats.volume).toBeCloseTo(6000, 6);
		expect(loadModelPreview([new File([head(0)], "points.ply")])).rejects.toThrow("only points");
	});
});

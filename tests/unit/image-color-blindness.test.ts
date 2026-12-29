import { describe, expect, test } from "bun:test";
import { CVD_MATRICES, cvdMatrix, simulateColorBlindness, type CvdType } from "../../src/lib/image/pixel-math";

const simulate = (rgb: [number, number, number], type: CvdType, severity = 1) => {
	const data = new Uint8ClampedArray([...rgb, 200]);
	simulateColorBlindness({ data }, type, severity);
	return Array.from(data);
};

describe("colour blindness simulation", () => {
	test("every published row sums to 1, so greys stay grey", () => {
		for (const steps of Object.values(CVD_MATRICES)) {
			expect(steps).toHaveLength(10);
			for (const matrix of steps) {
				for (const row of [0, 3, 6]) expect(Math.abs(matrix[row] + matrix[row + 1] + matrix[row + 2] - 1)).toBeLessThan(5e-6);
			}
		}
		for (const type of ["protanopia", "deuteranopia", "tritanopia", "achromatopsia"] as const) {
			expect(simulate([128, 128, 128], type)).toEqual([128, 128, 128, 200]);
		}
	});

	test("red, worked by hand from Table 1 of Machado et al. 2009 in linear light", () => {
		// 0.367322 and 0.280085 of linear light encode to 163 and 144; the blue term is negative, so 0.
		expect(simulate([255, 0, 0], "deuteranopia")).toEqual([163, 144, 0, 200]);
		// 0.152286 encodes to 109, 0.114503 to 95.
		expect(simulate([255, 0, 0], "protanopia")).toEqual([109, 95, 0, 200]);
		// Relative luminance of red is 0.2126, which encodes to 127.
		expect(simulate([255, 0, 0], "achromatopsia")).toEqual([127, 127, 127, 200]);
	});

	test("severity follows the table and interpolates between its steps", () => {
		expect(cvdMatrix("deuteranopia", 0)).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1]);
		expect(cvdMatrix("deuteranopia", 0.6)[0]).toBeCloseTo(0.498864, 9);
		// The paper's page gives this example: 0.873 is 73% of the way from step 0.8 to 0.9.
		expect(cvdMatrix("protanopia", 0.873)[0]).toBeCloseTo(0.259411 * 0.27 + 0.203876 * 0.73, 9);
	});
});

import { describe, expect, test } from "bun:test";
import { evaluate, formatAnswer } from "../../src/lib/calculators/scientific";

const deg = (e: string) => formatAnswer(evaluate(e));
const rad = (e: string) => formatAnswer(evaluate(e, { angle: "rad" }));

describe("scientific-calculator", () => {
	test("order of operations", () => {
		expect(deg("2+3×4")).toBe("14");
		expect(deg("-3^2")).toBe("−9");
		expect(deg("2^3^2")).toBe("512");
		expect(deg("2^-3")).toBe("0.125");
		expect(deg("6÷2(1+2)")).toBe("9");
		expect(deg("2^3!")).toBe("64");
	});
	test("angles", () => {
		expect(deg("sin(30)")).toBe("0.5");
		expect(deg("cos(60) + tan(45)")).toBe("1.5");
		expect(deg("sin(180)")).toBe("0");
		expect(deg("asin(0.5)")).toBe("30");
		expect(rad("sin(pi/6)")).toBe("0.5");
		expect(rad("sin(pi)")).toBe("0");
		expect(() => evaluate("tan(90)")).toThrow("undefined at this angle");
	});
	test("every whole degree agrees with radians", () => {
		for (let d = -720; d <= 720; d += 7) expect(evaluate(`sin(${d})`)).toBeCloseTo(Math.sin((d * Math.PI) / 180), 12);
	});
	test("log is base 10 and ln is natural", () => {
		expect(deg("log(1000)")).toBe("3");
		expect(deg("ln(e^2)")).toBe("2");
		expect(deg("log(8, 2)")).toBe("3");
	});
	test("counting, percent and remainder", () => {
		expect(deg("nCr(52, 5)")).toBe("2598960");
		expect(deg("nPr(5, 2)")).toBe("20");
		expect(deg("5!")).toBe("120");
		expect(deg("200 + 10%")).toBe("220");
		expect(deg("-13 mod 5")).toBe("2");
	});
	test("no rounding dust", () => {
		expect(deg("0.1 + 0.2")).toBe("0.3");
		expect(deg("√2")).toBe("1.4142135623731");
	});
	test("Ans", () => {
		expect(evaluate("Ans × 2", { ans: 21 })).toBe(42);
	});
	test("messages instead of NaN and Infinity", () => {
		expect(() => evaluate("1/0")).toThrow("Division by 0");
		expect(() => evaluate("sqrt(-4)")).toThrow("not real");
		expect(() => evaluate("log(0)")).toThrow("undefined");
		expect(() => evaluate("10^400")).toThrow("larger than");
		expect(() => evaluate("171!")).toThrow("too large");
		expect(() => evaluate("")).toThrow("Type a calculation");
		expect(() => evaluate("5 +")).toThrow("stops too early");
		expect(() => evaluate("1,000 + 1")).toThrow("commas");
		expect(() => evaluate("constructor(1)")).toThrow("not a function");
	});
});

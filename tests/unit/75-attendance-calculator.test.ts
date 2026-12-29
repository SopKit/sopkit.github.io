import { describe, expect, test } from "bun:test";
import { attendancePlan, checkAttendance } from "@/lib/calculators/attendance";

describe("attendance", () => {
	const plan = (attended: number, held: number, target = 75, left: number | null = null) => attendancePlan({ attended, held, target, left });
	test("classes that can be missed", () => {
		expect(plan(32, 42).canMiss).toBe(0);
		expect(plan(45, 50).canMiss).toBe(10);
		expect(plan(30, 40).canMiss).toBe(0);
	});
	test("classes needed to recover", () => {
		expect(plan(22, 32).mustAttend).toBe(8);
		expect(plan(39, 40, 100).mustAttend).toBeNull();
	});
	test("the counts are the exact turning points", () => {
		for (const target of [60, 65, 75, 80, 85]) {
			for (let held = 1; held <= 40; held++) {
				for (let attended = 0; attended <= held; attended++) {
					const p = plan(attended, held, target);
					const ok = (a: number, h: number) => a * 100 >= target * h;
					if (p.enough) {
						expect(ok(attended, held + p.canMiss)).toBe(true);
						expect(ok(attended, held + p.canMiss + 1)).toBe(false);
					} else {
						const n = p.mustAttend ?? 0;
						expect(ok(attended + n, held + n)).toBe(true);
						expect(ok(attended + n - 1, held + n - 1)).toBe(false);
					}
				}
			}
		}
	});
	test("rest of the term", () => {
		expect(plan(32, 42, 75, 30).term).toEqual({ left: 30, attend: 22, miss: 8, reachable: true, best: (62 / 72) * 100 });
		expect(plan(10, 40, 75, 10).term?.reachable).toBe(false);
	});
	test("refuses impossible input", () => {
		expect(checkAttendance({ attended: 50, held: 40, target: 75 })).toContain("cannot be more");
		expect(checkAttendance({ attended: 2.5, held: 40, target: 75 })).toContain("whole number");
		expect(checkAttendance({ attended: 1, held: 0, target: 75 })).toContain("total classes");
		expect(checkAttendance({ attended: 1, held: 2, target: 0 })).toContain("target");
	});
});

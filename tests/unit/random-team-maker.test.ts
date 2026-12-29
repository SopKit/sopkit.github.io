import { describe, expect, it } from "bun:test";
import { makeTeams, parseNames, teamCount, teamsText } from "@/lib/random/teams";

const people = (n: number) => Array.from({ length: n }, (_, i) => `P${i + 1}`);

describe("random teams", () => {
	it("cleans pasted lists", () => {
		expect(parseNames("1. Ada\n2) Lin\n- Mo\n• Noor\n\n  Tess  \n3rd Place Pat")).toEqual(["Ada", "Lin", "Mo", "Noor", "Tess", "3rd Place Pat"]);
	});
	it("uses everyone once, with sizes one apart at most", () => {
		for (const [n, teams] of [[23, 4], [6, 2], [7, 7], [10, 3]]) {
			const result = makeTeams(people(n), teams);
			expect(result.flat().sort()).toEqual(people(n).sort());
			const sizes = result.map((t) => t.length);
			expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
		}
		expect(makeTeams(people(23), 4).map((t) => t.length)).toEqual([6, 6, 6, 5]);
	});
	it("puts a person in each team equally often", () => {
		const seen = [0, 0, 0];
		for (let i = 0; i < 9000; i++) seen[makeTeams(people(6), 3).findIndex((t) => t.includes("P1"))]++;
		for (const count of seen) expect(Math.abs(count - 3000)).toBeLessThan(260); // more than 5 standard deviations
	});
	it("works from a team size", () => {
		expect(teamCount(23, "size", "5")).toEqual({ count: 5 });
		expect(teamCount(23, "teams", "4")).toEqual({ count: 4 });
		expect(teamCount(3, "teams", "4")).toHaveProperty("error");
		expect(teamCount(1, "teams", "1")).toHaveProperty("error");
		expect(teamCount(5, "size", "0")).toHaveProperty("error");
	});
	it("writes text to paste", () => {
		expect(teamsText([["Ada", "Mo"], ["Lin"]])).toBe("Team 1\nAda\nMo\n\nTeam 2\nLin");
	});
});

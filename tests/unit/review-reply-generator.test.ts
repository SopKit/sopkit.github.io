import { describe, expect, test } from "bun:test";
import { buildReply, checkReply, topicsInReview, type ReplyInput } from "../../src/lib/writers/review-reply";

const base: ReplyInput = {
	review: "", stars: 2, reviewer: "Karen Lee", business: "Corner Bakery", signer: "Sam", liked: "", problem: "the wait", outcome: "fixed",
	fix: "added a second person at the counter on Saturdays", contact: "sam@corner.example", confidential: false, variant: 0,
};

describe("reading the review", () => {
	test("names the subjects it finds", () => {
		expect(topicsInReview("Waited 40 minutes and the waiter was rude", false)).toEqual(["the wait", "how our staff treated you"]);
		expect(topicsInReview("Delicious food, friendly staff", true)).toEqual(["the team", "the food"]);
		expect(topicsInReview("Meh", false)).toEqual([]);
	});
});

describe("reply", () => {
	test("uses the owner's own fix and offers a contact", () => {
		expect(buildReply(base)).toBe(
			"Hi Karen,\nI am sorry about the wait. Since then we have added a second person at the counter on Saturdays. Please contact me at sam@corner.example so that I can put it right.\nSam, Corner Bakery",
		);
	});
	test("three wordings differ and wrap around", () => {
		const texts = [0, 1, 2, 3].map((variant) => buildReply({ ...base, variant }));
		expect(new Set(texts).size).toBe(3);
		expect(texts[3]).toBe(texts[0]);
	});
	test("confidential replies never confirm the writer is a client or name the problem", () => {
		for (const stars of [1, 3, 5]) {
			const text = buildReply({ ...base, stars, confidential: true, liked: "the surgery", problem: "my diagnosis" });
			expect(text).not.toMatch(/surgery|diagnosis|visit|appointment|counter/);
			expect(checkReply(text, true)).toEqual([]);
		}
	});
});

describe("checks", () => {
	test("benefit for changing a review is flagged, a plain refund is not", () => {
		expect(checkReply("We will give you a discount if you update your review.", false)).toHaveLength(1);
		expect(checkReply("We have sent your refund today.", false)).toEqual([]);
	});
	test("attacks and patient hints are flagged", () => {
		expect(checkReply("You are lying.", false)).toHaveLength(1);
		expect(checkReply("Sorry about your appointment.", true)).toHaveLength(1);
		expect(checkReply("Sorry about your appointment.", false)).toEqual([]);
	});
});

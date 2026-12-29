import { describe, expect, test } from "bun:test";
import { buildFaqSchema, faqAdvice, parseFaqText } from "@/lib/seo-tools/head-tags";

const pair = { question: "Can I pay in cash?", answer: "Yes." };

describe("faq-schema-generator", () => {
	test("follows the FAQPage shape on schema.org", () => {
		expect(JSON.parse(buildFaqSchema([pair], false))).toEqual({
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: [{ "@type": "Question", name: "Can I pay in cash?", acceptedAnswer: { "@type": "Answer", text: "Yes." } }],
		});
	});
	test("an answer that mentions </script> cannot close the tag", () => {
		const html = buildFaqSchema([{ question: "Where does it go?", answer: "Before </script> in the head." }]);
		expect(html.match(/<\/script>/g)).toHaveLength(1);
		const json = html.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
		expect(JSON.parse(json).mainEntity[0].acceptedAnswer.text).toBe("Before </script> in the head.");
	});
	test("half-filled pairs are left out and named", () => {
		const pairs = [pair, { question: "Open late?", answer: "" }];
		expect(JSON.parse(buildFaqSchema(pairs, false)).mainEntity).toHaveLength(1);
		expect(faqAdvice(pairs).fix).toHaveLength(1);
	});
	test("reads both ways of pasting a list", () => {
		const expected = [
			{ question: "Do you ship abroad?", answer: "Yes, to 40 countries." },
			{ question: "How long does it take?", answer: "Seven to ten days." },
		];
		expect(parseFaqText("Do you ship abroad?\nYes, to 40 countries.\n\nHow long does it take?\nSeven to ten days.")).toEqual(expected);
		expect(parseFaqText("Q: Do you ship abroad?\nA: Yes, to 40 countries.\nQ: How long does it take?\nA: Seven to ten days.")).toEqual(expected);
	});
});

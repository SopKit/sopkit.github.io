import { expect, test } from "bun:test";
import { wrapText } from "@/lib/image/mock-chat";

const width = (text: string) => [...text].length;

test("fake-chat-generator wraps words, cuts long ones and keeps line breaks", () => {
	expect(wrapText("the hedge is on fire", 9, width)).toEqual(["the hedge", "is on", "fire"]);
	expect(wrapText("abcdefghij kl", 4, width)).toEqual(["abcd", "efgh", "ij", "kl"]);
	expect(wrapText("one\n\ntwo", 9, width)).toEqual(["one", "", "two"]);
	expect(wrapText("", 9, width)).toEqual([""]);
});
